import type { Locale } from "@/i18n/config";
import TrackedLink from "@/components/analytics/TrackedLink";
import TrackOnMount from "@/components/analytics/TrackOnMount";

/* Invitacion a crear la cuenta debajo de un prompt free abierto sin sesion (2026-12-24).
 * El prompt ya se ve completo: la cuenta sirve para guardar, no para leer ni para abrir mas. */

interface Props {
  locale: Locale;
  promptId: string;
}

export default function SignupInvite({ locale, promptId }: Props) {
  const copy =
    locale === "es"
      ? {
          title: "Guarda este prompt en tu cuenta gratis",
          body: "Con tu correo o con Google. Guardas favoritos y colecciones, y descargas ARTO Anima.",
          cta: "Crear cuenta gratis",
        }
      : {
          title: "Save this prompt to your free account",
          body: "With your email or Google. You can save favorites and collections, and download ARTO Anima.",
          cta: "Create free account",
        };
  return (
    <aside
      className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--lime)] p-5"
      data-testid="signup-invite"
    >
      <TrackOnMount event="signup_invite_viewed" props={{ prompt_id: promptId, locale }} />
      <div className="min-w-0">
        <p className="font-semibold text-black">{copy.title}</p>
        <p className="mt-1 text-sm text-black">{copy.body}</p>
      </div>
      <TrackedLink
        event="signup_invite_clicked"
        props={{ prompt_id: promptId, locale }}
        href={`/${locale}/login?next=${encodeURIComponent(`/${locale}/prompts/${promptId}`)}`}
        className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
      >
        {copy.cta}
      </TrackedLink>
    </aside>
  );
}
