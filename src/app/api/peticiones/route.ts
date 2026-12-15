import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { canRequest, parseRequest, REQUESTS_PER_HOUR } from "@/lib/peticiones";
import { sendToEntrada } from "@/lib/peticiones-notion";

/* POST /api/peticiones  { kind, title, detail, tool?, lang? }
 *
 * Peticiones de prompts, skills, agentes o servicios (Victor, 15 dic 2026). Solo Pro y planes
 * superiores (src/lib/peticiones.ts, REQUEST_TIERS).
 *
 *  1. Mismo origen: con Origin de otro sitio responde 403. Sin CORS.
 *  2. Sesion de Supabase con getUser() (valida el JWT contra Supabase) -> 401 sin sesion.
 *  3. Plan en profiles.tier con service role, igual que getViewer. Si no se puede leer, cuenta
 *     como free: falla cerrado, nunca deja pedir por un error de base -> 403 "not_pro".
 *  4. Validacion de campos (parseRequest) -> 400 con el campo que fallo.
 *  5. Limite por usuario: 5 peticiones validas por hora (rate_limits; la funcion SQL solo cuenta
 *     ventanas de una hora, asi que el maximo es 120 al dia por cuenta Pro). Falla abierto si la
 *     base no responde, como todo el sitio (Fable H2, aceptado: cada fila exige una cuenta que paga).
 *  6. Fila nueva en 📥 ASAI Entrada (Origen Usuario, Estado Nueva). Si Notion no esta
 *     configurado responde 503; si Notion falla, 502 y la persona puede reintentar.
 *
 * El correo y el id del usuario salen de la sesion, nunca del cuerpo de la peticion. No manda
 * correos ni toca la base fuera de rate_limits. Todo sale con no-store. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };

function json(body: unknown, status: number, extra: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { ...NO_STORE, ...extra } });
}

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === request.nextUrl.host || new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);

  let userId: string | null = null;
  let email: string | null = null;
  try {
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    userId = user?.id ?? null;
    email = user?.email ?? null;
  } catch {
    userId = null;
  }
  if (!userId || !email) return json({ error: "unauthenticated" }, 401);

  let tier = "free";
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("profiles").select("tier").eq("id", userId).maybeSingle();
    if (error) console.error("[peticiones] no se pudo leer el plan:", error.message);
    else if (typeof data?.tier === "string") tier = data.tier;
  } catch (err) {
    console.error("[peticiones] no se pudo leer el plan:", err instanceof Error ? err.message : err);
  }
  if (!canRequest(tier)) return json({ error: "not_pro" }, 403);

  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return json({ error: "unsupported_media_type" }, 415);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const parsed = parseRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const rl = await checkRateLimit(`peticion:user:${userId}`, REQUESTS_PER_HOUR);
  if (rl.limited) {
    return json({ error: "rate_limited", retryAfter: rl.retryAfterSec }, 429, { "Retry-After": String(rl.retryAfterSec) });
  }

  const result = await sendToEntrada(parsed.value, { userId, email, tier });
  if (!result.ok) {
    return json({ error: result.reason }, result.reason === "not_configured" ? 503 : 502);
  }
  console.log(JSON.stringify({ event: "peticion_recibida", userId, tier, kind: parsed.value.kind, at: new Date().toISOString() }));
  return json({ ok: true }, 200);
}
