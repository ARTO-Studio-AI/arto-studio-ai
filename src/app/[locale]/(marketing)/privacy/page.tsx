import type { Metadata } from "next";
import Link from "next/link";
import { localeOf, pageMetadata } from "@/lib/seo";
import { CookieSettingsButton } from "@/components/CookieBanner";

/* Aviso de privacidad (reescrito el 9 oct 2026, punto 13 de Victor). Describe lo que
 * el codigo hace hoy, nada mas: si cambia un proveedor, una cookie o una retencion,
 * se cambia aqui en el mismo PR. Fuentes: src/lib/consent.ts (cookies y aviso),
 * src/lib/analytics.ts (PostHog), src/lib/ga.ts (Google Analytics), src/lib/meta-pixel.ts (pixel de Meta), src/lib/attribution.ts (asai_utm), src/lib/promo.ts (asai_promo_24h), src/proxy.ts
 * (asai_vid), src/lib/marketing-list.ts (lista y doble opt-in), docs/DECISIONES.md D9. */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("privacy", localeOf(locale));
}

const CONTACT = "contact@artogroup.com";
const UPDATED = { es: "29 de diciembre de 2026", en: "December 29, 2026" };

type Cookie = { name: string; purpose: string; duration: string; kind: string };

const COOKIES: Record<"es" | "en", Cookie[]> = {
  es: [
    { name: "sb-…-auth-token(.N)", purpose: "Mantiene tu sesión iniciada (Supabase).", duration: "Hasta 400 días o hasta que cierres sesión", kind: "Esencial" },
    { name: "asai_vid", purpose: "Identificador anónimo para el contador de 3 prompts gratis al día y para evitar abusos.", duration: "1 año", kind: "Esencial" },
    { name: "NEXT_LOCALE", purpose: "Recuerda el idioma que elegiste.", duration: "1 año", kind: "Esencial" },
    { name: "asai_next, asai_signup", purpose: "Te regresan a la página donde estabas y guardan empresa y rol mientras creas tu cuenta.", duration: "15 a 60 minutos", kind: "Esencial" },
    { name: "asai_consent", purpose: "Guarda lo que elegiste en el aviso de cookies.", duration: "6 meses", kind: "Esencial" },
    { name: "asai_promo_24h", purpose: "Guarda qué oferta de Pro te tocó y cuándo empezó su reloj, para que no se reinicie y para darte en el pago el descuento que viste. Solo guarda el identificador de cada oferta y esa hora, firmados.", duration: "400 días", kind: "Esencial" },
    { name: "asai_utm", purpose: "De qué campaña o sitio llegaste la primera vez (parámetros utm y sitio de origen, sin datos personales). También sirve para mostrarte la oferta de esa campaña, si la hay.", duration: "30 días", kind: "Analítica, solo con tu permiso" },
    { name: "ph_…_posthog", purpose: "Analítica de producto de PostHog: qué páginas y funciones se usan. PostHog guarda también un registro en el almacenamiento local del navegador.", duration: "1 año", kind: "Analítica, solo con tu permiso" },
    { name: "_ga, _ga_…", purpose: "Google Analytics: cuántas personas visitan el sitio, qué páginas ven y de dónde llegan. Sin funciones de publicidad.", duration: "2 años", kind: "Analítica, solo con tu permiso" },
    { name: "_fbp, _fbc", purpose: "Pixel de Meta: nos dice si llegaste desde un anuncio de Instagram o Facebook y si después hiciste el Brand Roast, dejaste tu correo o creaste una cuenta, para saber qué anuncios funcionan.", duration: "90 días", kind: "Publicidad, solo si eliges «Aceptar todo»" },
  ],
  en: [
    { name: "sb-…-auth-token(.N)", purpose: "Keeps you signed in (Supabase).", duration: "Up to 400 days or until you sign out", kind: "Essential" },
    { name: "asai_vid", purpose: "Anonymous identifier for the 3 free prompts per day counter and to prevent abuse.", duration: "1 year", kind: "Essential" },
    { name: "NEXT_LOCALE", purpose: "Remembers the language you chose.", duration: "1 year", kind: "Essential" },
    { name: "asai_next, asai_signup", purpose: "Bring you back to the page you were on and keep company and role while you create your account.", duration: "15 to 60 minutes", kind: "Essential" },
    { name: "asai_consent", purpose: "Stores your choice in the cookie notice.", duration: "6 months", kind: "Essential" },
    { name: "asai_promo_24h", purpose: "Stores which Pro offer you got and when its clock started, so it does not restart and checkout gives you the discount you saw. It only holds each offer's identifier and that time, signed.", duration: "400 days", kind: "Essential" },
    { name: "asai_utm", purpose: "Which campaign or site brought you here the first time (utm parameters and referring site, no personal data). It is also used to show you that campaign's offer, if there is one.", duration: "30 days", kind: "Analytics, only with your permission" },
    { name: "ph_…_posthog", purpose: "PostHog product analytics: which pages and features get used. PostHog also keeps a record in the browser's local storage.", duration: "1 year", kind: "Analytics, only with your permission" },
    { name: "_ga, _ga_…", purpose: "Google Analytics: how many people visit the site, which pages they see and where they come from. No advertising features.", duration: "2 years", kind: "Analytics, only with your permission" },
    { name: "_fbp, _fbc", purpose: "Meta pixel: tells us whether you came from an Instagram or Facebook ad and whether you then ran the Brand Roast, left your email or created an account, so we know which ads work.", duration: "90 days", kind: "Advertising, only if you choose \"Accept all\"" },
  ],
};

type Provider = { name: string; what: string };

const PROVIDERS: Record<"es" | "en", Provider[]> = {
  es: [
    { name: "Supabase", what: "Base de datos y autenticación (enlace mágico y Google). Guarda tu cuenta, favoritos, colecciones y búsquedas." },
    { name: "Vercel", what: "Aloja el sitio. Vercel Web Analytics y Speed Insights miden visitas y velocidad de forma agregada y sin cookies." },
    { name: "Resend", what: "Envía los correos: enlaces de acceso, reporte del Brand Roast y, solo si lo aceptaste, promociones." },
    { name: "PostHog", what: "Analítica de producto, solo si la aceptas en el aviso de cookies. Te identificamos con un número interno, nunca con tu correo. Sin grabación de sesiones." },
    { name: "Anthropic", what: "Escribe las recomendaciones de la búsqueda y el análisis del Brand Roast. Recibe el texto de tu búsqueda o, en el roast, el nombre, industria, tamaño, sitio y descripción de la marca, más el texto público que leemos de ese sitio." },
    { name: "OpenAI", what: "Convierte el texto de tu búsqueda en un vector para encontrar los prompts más parecidos." },
    { name: "Google", what: "Si eliges iniciar sesión con Google, nos comparte tu nombre, correo y foto. Y, solo si aceptas la analítica en el aviso de cookies, Google Analytics mide visitas y páginas vistas con un identificador seudónimo (un número aleatorio, no tu nombre ni tu correo); tenemos apagadas sus funciones de publicidad y Google Signals." },
    { name: "Notion", what: "Si tienes plan Pro o superior y mandas una petición en /peticiones, guardamos en Notion lo que escribiste, tu correo, tu plan, tu número de usuario y el idioma de la página, para que el equipo la revise y te conteste. Solo entra ahí lo que mandas en ese formulario." },
    { name: "Stripe", what: "Procesa los pagos si contratas un plan. Nosotros solo guardamos tu id de cliente y el estado de la suscripción, nunca tu tarjeta." },
    { name: "Meta", what: "Solo si eliges «Aceptar todo» en el aviso de cookies, el pixel de Meta registra las páginas que ves, si haces el Brand Roast (industria y calificación), si dejas tu correo para recibir el reporte y si creas una cuenta. Esos mismos eventos también los mandamos a Meta desde nuestro servidor, con tu dirección IP, tu navegador y las cookies _fbp y _fbc. Cuando ya nos diste tu correo (al pedir el reporte o al crear la cuenta), va también cifrado: un código irreversible, nunca el correo en claro. Al crear una cuenta mandamos además un código irreversible de tu número de usuario y si entraste con Google o con correo. Nunca mandamos el nombre de la marca ni lo que escribes. Meta lo cruza con tu cuenta de Instagram o Facebook, si tienes una, y lo usa para medir nuestros anuncios y mostrarlos a personas parecidas. En las páginas de un roast compartido no se manda nada." },
  ],
  en: [
    { name: "Supabase", what: "Database and authentication (magic link and Google). Stores your account, favorites, collections and searches." },
    { name: "Vercel", what: "Hosts the site. Vercel Web Analytics and Speed Insights measure visits and speed in aggregate, without cookies." },
    { name: "Resend", what: "Sends our emails: sign-in links, the Brand Roast report and, only if you opted in, promotions." },
    { name: "PostHog", what: "Product analytics, only if you accept it in the cookie notice. We identify you by an internal number, never by your email. No session recording." },
    { name: "Anthropic", what: "Writes the search recommendations and the Brand Roast analysis. Receives your search text or, in the roast, the brand's name, industry, size, website and description, plus the public text we read from that website." },
    { name: "OpenAI", what: "Turns your search text into a vector to find the closest prompts." },
    { name: "Google", what: "If you choose to sign in with Google, it shares your name, email and photo with us. And, only if you accept analytics in the cookie notice, Google Analytics measures visits and page views with a pseudonymous identifier (a random number, not your name or email); its advertising features and Google Signals are turned off." },
    { name: "Notion", what: "If you have a Pro plan or higher and send a request on /peticiones, we store what you wrote, your email, your plan, your user ID and the page language in Notion, so the team can review it and reply. Only what you send through that form goes there." },
    { name: "Stripe", what: "Processes payments if you buy a plan. We only keep your customer id and subscription status, never your card." },
    { name: "Meta", what: "Only if you choose \"Accept all\" in the cookie notice, the Meta pixel records the pages you see, whether you run the Brand Roast (industry and score), whether you leave your email to get the report and whether you create an account. We also send those same events to Meta from our server, with your IP address, your browser and the _fbp and _fbc cookies. Once you have given us your email (to get the report or to create an account), it goes too, hashed: an irreversible code, never the email itself. When you create an account we also send an irreversible code of your user ID and whether you signed up with Google or with email. We never send the brand name or anything you type. Meta matches it with your Instagram or Facebook account, if you have one, and uses it to measure our ads and show them to similar people. Nothing is sent on shared roast pages." },
  ],
};

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = localeOf(raw) === "es" ? "es" : "en";
  const es = locale === "es";
  const mail = <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Legal</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{es ? "Aviso de privacidad" : "Privacy policy"}</h1>
      <p className="mt-3 text-sm text-zinc-500">
        {es ? "Última actualización: " : "Last updated: "}
        {UPDATED[locale]}
      </p>

      <div className="prose prose-neutral mt-10 max-w-none text-zinc-800">
        {es ? (
          <p>
            ARTO Studio AI (creative.artostudio.ai, el «Servicio») es un producto de ARTO Group operado por ARTO Inc., sociedad constituida en Delaware, Estados Unidos, con domicilio en 101 Avenue of the Americas, Fl 8, New York, NY 10013, que también cobra los planes («nosotros») y es responsable de tus datos personales. Este aviso
            explica qué datos personales tratamos, para qué, con quién los compartimos y qué derechos tienes. Para
            cualquier duda o solicitud escríbenos a {mail}.
          </p>
        ) : (
          <p>
            ARTO Studio AI (creative.artostudio.ai, the &quot;Service&quot;) is an ARTO Group product operated by ARTO Inc., a Delaware corporation located at 101 Avenue of the Americas, Fl 8, New York, NY 10013, which also bills the plans (&quot;we&quot;) and is the controller of your personal data. This
            policy explains what personal data we process, why, who we share it with and what rights you have. For any
            question or request, email {mail}.
          </p>
        )}

        <h2>{es ? "Qué datos tratamos" : "What data we process"}</h2>
        <ul>
          <li>
            <strong>{es ? "Cuenta:" : "Account:"}</strong>{" "}
            {es
              ? "tu correo y, si los das, tu empresa y tu rol. Si entras con Google, también tu nombre y tu foto. Guardamos de qué campaña llegaste cuando aceptaste la analítica."
              : "your email and, if you provide them, your company and role. If you sign in with Google, also your name and photo. We store which campaign brought you if you accepted analytics."}
          </li>
          <li>
            <strong>{es ? "Uso:" : "Usage:"}</strong>{" "}
            {es
              ? "las búsquedas que haces (texto, idioma y resultado), los prompts que abres, favoritos y colecciones, y cuántos prompts gratis abriste hoy."
              : "the searches you run (text, language and result), the prompts you open, favorites and collections, and how many free prompts you opened today."}
          </li>
          <li>
            <strong>Brand Roast:</strong>{" "}
            {es
              ? "el nombre, sitio web, industria, tamaño de empresa y descripción de la marca que evalúas, y el resultado. Nuestro servidor lee la página pública de ese sitio. Si dejas tu correo para recibir el reporte, lo guardamos con el resultado."
              : "the name, website, industry, company size and description of the brand you roast, and the result. Our server reads the public page of that website. If you leave your email to get the report, we store it with the result."}
          </li>
          <li>
            <strong>{es ? "Listas de espera:" : "Waitlists:"}</strong>{" "}
            {es
              ? "tu correo, el idioma, si marcaste la casilla de promociones (con la fecha y la versión del texto) y, si aceptaste la analítica, de qué campaña o sitio llegaste la primera vez."
              : "your email, language, whether you ticked the promotions box (with the date and the version of the text) and, if you accepted analytics, which campaign or site first brought you here."}
          </li>
          <li>
            <strong>{es ? "Pagos:" : "Payments:"}</strong>{" "}
            {es
              ? "si contratas un plan, tu id de cliente de Stripe, tu plan y el estado de la suscripción."
              : "if you buy a plan, your Stripe customer id, plan and subscription status."}
          </li>
          <li>
            <strong>{es ? "Técnicos:" : "Technical:"}</strong>{" "}
            {es
              ? "registros del servidor (rutas y errores) y tu IP para limitar abusos, que se borra a los 7 días."
              : "server logs (paths and errors) and your IP to limit abuse, deleted after 7 days."}
          </li>
        </ul>

        <h2>{es ? "Para qué los usamos" : "Why we use it"}</h2>
        <ul>
          {(es
            ? [
                "Darte acceso a tu cuenta, tus favoritos y colecciones, y aplicar el límite del plan gratis.",
                "Responder tus búsquedas y generar el Brand Roast.",
                "Mandarte los correos que pediste: enlaces de acceso, el reporte del roast y el aviso de apertura de una lista de espera.",
                "Mejorar el catálogo con lo que la gente busca y no encuentra.",
                "Cobrar tu plan, si contratas uno.",
                "Medir qué funciona del sitio, solo si aceptas la analítica.",
                "Medir qué anuncios de Instagram y Facebook traen gente al sitio y mostrarlos a personas parecidas, solo si eliges «Aceptar todo».",
                "Mandarte promociones, prompts nuevos y lanzamientos, solo si marcaste la casilla para recibirlos.",
              ]
            : [
                "Give you access to your account, favorites and collections, and apply the free plan limit.",
                "Answer your searches and generate the Brand Roast.",
                "Send the emails you asked for: sign-in links, the roast report and the opening notice of a waitlist.",
                "Improve the catalog with what people search for and don't find.",
                "Charge your plan, if you buy one.",
                "Measure what works on the site, only if you accept analytics.",
                "Measure which Instagram and Facebook ads bring people to the site and show them to similar people, only if you choose \"Accept all\".",
                "Send you promotions, new prompts and launches, only if you ticked the box to receive them.",
              ]
          ).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h2>{es ? "Correos de promoción" : "Promotional emails"}</h2>
        <p>
          {es
            ? "Solo te escribimos promociones si lo aceptaste de forma expresa: la casilla viene sin marcar. Si la marcas al crear tu cuenta, el enlace de acceso ya confirma que el correo es tuyo. Si la marcas en el Brand Roast o en una lista de espera, te mandamos un correo para confirmar y no te escribimos nada más hasta que confirmes. Cada correo trae un botón para darte de baja; la baja no afecta los correos de acceso ni los recibos."
            : "We only send promotions if you expressly opted in: the box comes unticked. If you tick it when you create your account, the sign-in link already proves the address is yours. If you tick it in the Brand Roast or on a waitlist, we send a confirmation email and send nothing else until you confirm. Every email has an unsubscribe button; unsubscribing doesn't affect sign-in emails or receipts."}
        </p>

        <h2>{es ? "Con quién los compartimos" : "Who we share it with"}</h2>
        <p>
          {es
            ? "Solo con los proveedores que necesitamos para dar el Servicio, para el fin que se indica. No vendemos ni rentamos tus datos y no los usamos para entrenar modelos de terceros."
            : "Only with the providers we need to run the Service, for the stated purpose. We don't sell or rent your data and we don't use it to train third-party models."}
        </p>
        <ul>
          {PROVIDERS[locale].map((p) => (
            <li key={p.name}>
              <strong>{p.name}:</strong> {p.what}
            </li>
          ))}
        </ul>
        <p>
          {es
            ? "Tus datos se tratan en Estados Unidos, donde están ARTO Inc. y la mayoría de estos proveedores, con las garantías de sus propios contratos de tratamiento de datos."
            : "Your data is processed in the United States, where ARTO Inc. and most of these providers are based, under the safeguards of their own data processing agreements."}
        </p>

        <h2 id="cookies">Cookies</h2>
        <p>
          {es
            ? "Usamos cookies esenciales sin pedirte permiso, porque sin ellas el sitio no funciona. El aviso tiene tres opciones: «Solo esenciales», «Solo analítica» (PostHog y Google Analytics) y «Aceptar todo», que suma el pixel de Meta para medir anuncios. Si no respondes, solo usamos las esenciales. Puedes cambiar tu elección cuando quieras:"
            : "We use essential cookies without asking, because the site doesn't work without them. The notice has three options: \"Essential only\", \"Analytics only\" (PostHog and Google Analytics) and \"Accept all\", which adds the Meta pixel to measure ads. If you don't answer, we only use essential cookies. You can change your choice at any time:"}{" "}
          <CookieSettingsButton label={es ? "abrir preferencias de cookies" : "open cookie preferences"} className="underline" />.
        </p>
        <div className="not-prose overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-zinc-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Cookie</th>
                <th className="py-2 pr-4 font-medium">{es ? "Para qué" : "Purpose"}</th>
                <th className="py-2 pr-4 font-medium">{es ? "Duración" : "Duration"}</th>
                <th className="py-2 font-medium">{es ? "Tipo" : "Type"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-zinc-700">
              {COOKIES[locale].map((c) => (
                <tr key={c.name}>
                  <td className="py-2 pr-4 font-mono text-xs">{c.name}</td>
                  <td className="py-2 pr-4">{c.purpose}</td>
                  <td className="py-2 pr-4">{c.duration}</td>
                  <td className="py-2">{c.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {es
            ? "Si visitaste otros sitios de artostudio.ai, tu navegador puede mostrar cookies de esos sitios (por ejemplo de Google Analytics o Meta). Este Servicio solo usa las que aparecen en la tabla."
            : "If you visited other artostudio.ai sites, your browser may show cookies from them (for example Google Analytics or Meta). This Service only uses the ones listed in the table."}
        </p>

        <h2>{es ? "Cuánto tiempo los guardamos" : "How long we keep it"}</h2>
        <p>
          {es
            ? "Tu cuenta y lo que guardas en ella se conservan mientras la cuenta exista. El texto de tus búsquedas se borra a los 12 meses. Si pides borrarla, eliminamos tus datos personales en un plazo de 30 días, también las peticiones que mandaste, salvo lo que la ley nos obligue a conservar (por ejemplo, registros de pago). Si te das de baja de la lista de correo, guardamos tu correo marcado como baja para no volver a escribirte."
            : "Your account and what you save in it are kept while the account exists. Your search text is deleted after 12 months. If you ask us to delete it, we remove your personal data within 30 days, including the requests you sent, except what the law requires us to keep (for example, payment records). If you unsubscribe from the mailing list, we keep your email marked as unsubscribed so we don't write to you again."}
        </p>

        <h2>{es ? "Tus derechos" : "Your rights"}</h2>
        <p>
          {es
            ? "Puedes pedir acceso a tus datos, corregirlos, cancelarlos u oponerte a su uso (derechos ARCO), retirar tu consentimiento y limitar el uso de tus datos. Escríbenos a "
            : "You can ask to access, correct or delete your data, object to its use, withdraw your consent and limit how we use it. Email "}
          {mail}
          {es
            ? " desde el correo de tu cuenta. Respondemos en un máximo de 20 días hábiles."
            : " from your account email. We reply within 20 business days."}
        </p>

        <h2>{es ? "Menores de edad" : "Minors"}</h2>
        <p>
          {es
            ? "El Servicio está pensado para profesionales y no está dirigido a menores de 18 años."
            : "The Service is meant for professionals and is not directed at anyone under 18."}
        </p>

        <h2>{es ? "Ley aplicable" : "Governing law"}</h2>
        <p>
          {es
            ? "ARTO Inc. es responsable de tus datos. Este aviso y el tratamiento de tus datos se rigen por las leyes federales de Estados Unidos y las del estado de Delaware, conforme a los Términos del servicio."
            : "ARTO Inc. is the controller of your data. This policy and the processing of your data are governed by the federal laws of the United States and the laws of the State of Delaware, in line with the Terms of Service."}
        </p>

        <h2>{es ? "Cambios a este aviso" : "Changes to this policy"}</h2>
        <p>
          {es
            ? "Si cambiamos de forma importante cómo tratamos tus datos, actualizamos esta página y, cuando el cambio lo amerite, avisamos por correo a quien tenga cuenta. La fecha de arriba indica la versión vigente."
            : "If we materially change how we handle your data, we update this page and, when the change warrants it, email account holders. The date at the top shows the current version."}
        </p>

        <hr />
        <p className="text-sm text-zinc-500">
          {es ? "Ver también: " : "See also: "}
          <Link href={`/${locale}/terms`}>{es ? "Términos del servicio" : "Terms of Service"}</Link>
        </p>
      </div>
    </article>
  );
}
