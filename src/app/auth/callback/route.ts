import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { adoptOpens } from "@/lib/prompt-limit";
import { captureServer } from "@/lib/analytics-server";
import { splitName } from "@/lib/resend-audience";
import { addToMarketingList } from "@/lib/marketing-list";
import { sendWelcome } from "@/lib/mailer";
import { isLocale } from "@/i18n/config";
import { safeNextPath } from "@/lib/safe-next";
import { defaultAfterLogin } from "@/lib/post-login";
import { CONSENT_COOKIE, analyticsAllowed } from "@/lib/consent";
import { queueMetaServerEvent } from "@/lib/meta-capi";
import {
  MARKETING_CONSENT_VERSION,
  NEXT_COOKIE,
  SIGNUP_COOKIE,
  UTM_COOKIE,
  parseMarketing,
  UTM_KEYS,
  cleanValue,
  parseFirstTouch,
  parseSignupExtra,
  signupSourceOf,
  type UtmKey,
} from "@/lib/attribution";

const VISITOR_COOKIE = "asai_vid";

/* Un usuario creado hace menos de esto y sin fila de signup en attribution_events
 * es un registro nuevo. El magic link caduca en 1 h, asi que 24 h sobra; los
 * usuarios anteriores a la Fase 1C tienen created_at viejo y caen en login. */
const SIGNUP_WINDOW_MS = 24 * 60 * 60 * 1000;

const PROFILE_CAPTURE_COLUMNS = [
  "company",
  "role",
  "signup_source",
  ...UTM_KEYS,
  "referrer",
  "signup_locale",
] as const;
type CaptureColumn = (typeof PROFILE_CAPTURE_COLUMNS)[number];
type ProfileCapture = Partial<Record<CaptureColumn, string | null>> & { full_name?: string | null };

/**
 * Captacion del signup (Fase 1C, 13 sep 2026). Corre despues del exchange y
 * nunca bloquea el login: cualquier fallo se registra en consola y se sigue.
 *
 *   1. Decide si es signup o login (ventana de 24 h + ausencia de fila).
 *   2. Signup: completa profiles con lo que el trigger no pudo copiar (Google no
 *      manda options.data), escribe attribution_events, manda signup_completed
 *      a PostHog, CompleteRegistration a Meta (solo con publicidad aceptada) y da de
 *      alta el contacto en la audiencia de Resend.
 *   3. Login: manda login_completed.
 */
async function recordSignupOrLogin(request: NextRequest, user: User): Promise<void> {
  const provider = cleanValue(user.app_metadata?.provider) ?? "email";
  const admin = createAdminClient();
  // PostHog solo con consentimiento de analitica (H-48, 9 oct 2026), igual que en el navegador.
  const analytics = analyticsAllowed(request.cookies.get(CONSENT_COOKIE)?.value);

  let isSignup = false;
  if (Date.now() - Date.parse(user.created_at) < SIGNUP_WINDOW_MS) {
    const { data: existing } = await admin
      .from("attribution_events")
      .select("id")
      .eq("event_type", "signup")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    isSignup = !existing;
  }

  if (!isSignup) {
    if (analytics) await captureServer(user.id, "login_completed", { provider });
    return;
  }

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const firstTouch = parseFirstTouch(request.cookies.get(UTM_COOKIE)?.value);
  const extra = parseSignupExtra(request.cookies.get(SIGNUP_COOKIE)?.value);

  // Prioridad: lo que viajo en el magic link (raw_user_meta_data) > cookies.
  const company = cleanValue(meta.company) ?? extra?.company ?? null;
  const role = cleanValue(meta.role) ?? extra?.role ?? null;
  const localeRaw = cleanValue(meta.signup_locale) ?? extra?.locale ?? null;
  const locale = isLocale(localeRaw) ? localeRaw : null;
  const utm: Partial<Record<UtmKey, string>> = {};
  for (const key of UTM_KEYS) {
    const value = cleanValue(meta[key]) ?? firstTouch?.[key];
    if (value) utm[key] = value;
  }
  const referrer = cleanValue(meta.referrer) ?? firstTouch?.referrer ?? null;
  const signupSource = cleanValue(meta.signup_source) ?? signupSourceOf(firstTouch);
  // Consentimiento de correos de promocion (2026-10-06). Sin respuesta explicita = no.
  const marketing = parseMarketing(meta.marketing_opt_in) ?? extra?.marketing ?? "no";
  const consentAt = new Date().toISOString();
  // Google no manda options.data: se deja el consentimiento en user_metadata para que la
  // lista de correo se pueda sacar de auth.users igual para los dos proveedores.
  if (!parseMarketing(meta.marketing_opt_in)) {
    const { error } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: {
        ...meta,
        marketing_opt_in: marketing,
        marketing_consent_version: MARKETING_CONSENT_VERSION,
        marketing_consent_at: consentAt,
      },
    });
    if (error) console.error("[auth/callback] no se pudo guardar el consentimiento:", error.message);
  }

  // Completa el perfil solo en las columnas que el trigger dejo vacias.
  const { data: profile } = await admin
    .from("profiles")
    .select(`full_name, ${PROFILE_CAPTURE_COLUMNS.join(", ")}`)
    .eq("id", user.id)
    .maybeSingle<ProfileCapture>();
  if (profile) {
    const patch: Record<string, string> = {};
    const fill = (column: CaptureColumn, value: string | null | undefined) => {
      if (value && !profile[column]) patch[column] = value;
    };
    fill("company", company);
    fill("role", role);
    fill("signup_source", signupSource);
    for (const key of UTM_KEYS) fill(key, utm[key]);
    fill("referrer", referrer);
    if (locale && !profile.signup_locale) {
      patch.signup_locale = locale;
      patch.preferred_language = locale;
    }
    if (Object.keys(patch).length > 0) {
      const { error } = await admin.from("profiles").update(patch).eq("id", user.id);
      if (error) console.error("[auth/callback] no se pudo completar profiles:", error.message);
    }
  }

  // H-61 (9 oct 2026): el usuario va en user_id (FK a auth.users). target_id es de
  // outreach_targets; con user.id ahi el insert fallaba siempre y la tabla quedo vacia.
  const { error: attrError } = await admin.from("attribution_events").insert({
    event_type: "signup",
    source: provider,
    source_detail: signupSource,
    user_id: user.id,
    user_email: user.email ?? null,
    utm_source: utm.utm_source ?? null,
    utm_medium: utm.utm_medium ?? null,
    utm_campaign: utm.utm_campaign ?? null,
    metadata: {
      utm_content: utm.utm_content ?? null,
      utm_term: utm.utm_term ?? null,
      referrer,
      landing_path: firstTouch?.landing_path ?? null,
      first_touch_at: firstTouch?.ts ?? null,
      locale,
      company,
      role,
      marketing_opt_in: marketing,
      marketing_consent_version: MARKETING_CONSENT_VERSION,
      marketing_consent_at: consentAt,
    },
  });
  if (attrError) console.error("[auth/callback] attribution_events fallo:", attrError.message);

  if (analytics) await captureServer(user.id, "signup_completed", {
    provider,
    signup_source: signupSource,
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    locale: locale ?? "en",
    has_company: !!company,
    has_role: !!role,
  });

  // API de conversiones (D19 fase 2): solo con la publicidad aceptada. El event_id es fijo
  // por persona, asi un callback repetido no cuenta dos altas. Con after() corre despues del
  // redirect: Meta lenta no frena el login.
  queueMetaServerEvent({
    name: "CompleteRegistration",
    request,
    eventId: `signup-${user.id}`,
    email: user.email,
    externalId: user.id,
    customData: { content_name: provider, status: "completed" },
  });

  // Solo quien marco la casilla entra a la audiencia de correos (antes entraban todos).
  if (user.email && marketing === "yes") {
    const fullName =
      cleanValue(profile?.full_name) ?? cleanValue(meta.full_name) ?? cleanValue(meta.name) ?? null;
    // Lista unica de promociones (newsletter_subscribers + audiencia de Resend).
    const list = await addToMarketingList({ email: user.email, source: "signup", userId: user.id, ...splitName(fullName) });
    if (list.ok && list.newlyActive) await sendWelcome(user.email, locale === "es" ? "es" : "en", list.unsubscribeToken);
  }
}

/* Idioma de la persona (H-62, 9 oct 2026). Con "/" el proxy decidia por Accept-Language y
 * quien se registraba en /es aterrizaba en /en. Orden: el idioma que la persona eligio en
 * el sitio (NEXT_LOCALE, la eleccion vigente), el del registro por enlace magico
 * (user_metadata) y el del registro con Google (cookie asai_signup, porque Google no
 * lleva options.data). */
function localeFor(request: NextRequest, user: User | null): string | undefined {
  const candidates = [
    request.cookies.get("NEXT_LOCALE")?.value,
    cleanValue(user?.user_metadata?.signup_locale),
    parseSignupExtra(request.cookies.get(SIGNUP_COOKIE)?.value)?.locale,
  ];
  return candidates.find((c) => isLocale(c));
}

function homeFor(request: NextRequest, user: User | null): string {
  const locale = localeFor(request, user);
  return locale ? `/${locale}` : "/";
}

/* Login en el idioma de la persona cuando el enlace falla (antes iba a /login sin idioma
 * y el proxy lo mandaba a /en aunque se hubiera registrado en /es). */
function loginPathFor(request: NextRequest): string {
  const home = homeFor(request, null);
  return home === "/" ? "/login" : `${home}/login`;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  // Use the public site URL from env (configured per Vercel project),
  // NOT url.origin: Vercel rewrite proxies can leak the standalone host.
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || url.origin).replace(/\/+$/, "");
  // H-46 (13 sep 2026): `next` viene de la peticion. Sin validar, `next=@evil.com`
  // o `next=.evil.com` sacaban al usuario del dominio ya con sesion iniciada.
  // El destino llega por query (flujos viejos) o por la cookie asai_next del registro free.
  const requestedNext = url.searchParams.get("next") ?? request.cookies.get(NEXT_COOKIE)?.value ?? null;

  if (code) {
    const sb = await createClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await sb.auth.getUser();

      // Contador free: las aperturas de hoy hechas como anonimo pasan al usuario,
      // asi registrarse no regala 3 prompts mas (D7). Nunca bloquea el login.
      const vid = request.cookies.get(VISITOR_COOKIE)?.value;
      if (vid && user) await adoptOpens(`vid:${vid}`, `user:${user.id}`);

      if (user) {
        try {
          await recordSignupOrLogin(request, user);
        } catch (err) {
          console.error("[auth/callback] captacion fallo, el login sigue:", err);
        }
      }

      // Sin `next` valido se llega a /inicio en el idioma de la persona (D28, 30 nov 2026).
      // Antes era homeFor (la home del idioma). La validacion de `next` no cambio.
      const next = safeNextPath(requestedNext, defaultAfterLogin(localeFor(request, user)), siteUrl);
      const res = NextResponse.redirect(`${siteUrl}${next}`);
      // La cookie corta de empresa/rol ya cumplio; se borra siempre.
      res.cookies.set(SIGNUP_COOKIE, "", { path: "/", maxAge: 0 });
      res.cookies.set(NEXT_COOKIE, "", { path: "/", maxAge: 0 });
      return res;
    }
    return NextResponse.redirect(`${siteUrl}${loginPathFor(request)}?error=${encodeURIComponent(error.message)}`);
  }

  return NextResponse.redirect(`${siteUrl}${loginPathFor(request)}?error=missing_code`);
}
