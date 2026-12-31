import type { Locale } from "@/i18n/config";
import { FREE_DAILY_OPENS } from "@/lib/prompt-limit";
import { fillFigures } from "@/lib/plan-figures";
import { getPlanFigures } from "@/lib/plan-figures-server";
import { proPriceIsStandard, withProPrice } from "@/lib/founder-seats";
import TrackedLink from "@/components/analytics/TrackedLink";

/* Pantalla de tope del contador free. No renderiza el cuerpo del prompt.
 * Copy fijo en ES/EN; la hora local de Madrid y Hermosillo se calcula con
 * Intl para que no quede mal cuando cambia el horario de verano.
 * Los tres CTAs mandan limit_cta_clicked (pricing | library | signup); el
 * free_limit_reached lo dispara la pagina al montar. */

interface Props {
  locale: Locale;
  title: string;
  promptId: string;
  signedIn: boolean;
  resetsAtUtc: string;
  /** Inicio del prompt, solo sin sesion, para que se reconozca que prompt es. */
  teaser?: string;
}

function localTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(new Date(iso));
}

export default async function PromptLimitReached({ locale, title, promptId, signedIn, resetsAtUtc, teaser }: Props) {
  const es = locale === "es";
  const madrid = localTime(resetsAtUtc, "Europe/Madrid");
  const hermosillo = localTime(resetsAtUtc, "America/Hermosillo");
  const n = FREE_DAILY_OPENS;

  const base = es
    ? {
        eyebrow: "Tope diario",
        body: `Abriste tus ${n} prompts gratis de hoy. Se reinicia a las 00:00 UTC (${madrid} en Madrid, ${hermosillo} en Hermosillo).`,
        primary: "Pasa a Pro por $9 USD al mes: los {total} prompts sin límite",
        secondary: "Volver a la biblioteca",
        signup: "Crea tu cuenta gratis",
        signupNote: "No da más aperturas, pero guarda tus favoritos y colecciones.",
      }
    : {
        eyebrow: "Daily limit",
        body: `You opened your ${n} free prompts for today. Resets at 00:00 UTC (${madrid} in Madrid, ${hermosillo} in Hermosillo).`,
        primary: "Go Pro for $9 USD a month: all {total} prompts, no daily limit",
        secondary: "Back to the library",
        signup: "Create your free account",
        signupNote: "It does not add opens, but it saves your favorites and collections.",
      };
  const [figures, standard] = await Promise.all([getPlanFigures(), proPriceIsStandard()]);
  const copy = withProPrice(fillFigures(base, figures, locale), standard);

  return (
    <section
      className="mt-6 rounded-[16px] border border-[var(--line)] bg-white p-6 sm:p-8"
      data-testid="prompt-limit-reached"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-2)]">{copy.eyebrow}</p>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-black">{title}</h2>
      <p className="mt-1 font-mono text-[11px] text-[var(--ink-2)]">{promptId}</p>
      {teaser && <p className="mt-4 whitespace-pre-wrap break-words text-sm text-[var(--ink-2)]">{teaser}</p>}
      <p className="mt-4 max-w-xl text-sm text-black">{copy.body}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <TrackedLink
          event="limit_cta_clicked"
          props={{ cta: "pricing", prompt_id: promptId, locale }}
          href={`/${locale}/pricing`}
          className="inline-flex items-center rounded-[6px] bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
        >
          {copy.primary}
        </TrackedLink>
        <TrackedLink
          event="limit_cta_clicked"
          props={{ cta: "library", prompt_id: promptId, locale }}
          href={`/${locale}/prompts`}
          className="inline-flex items-center rounded-[6px] border border-black/30 px-4 py-2.5 text-sm font-medium text-black transition hover:border-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
        >
          {copy.secondary}
        </TrackedLink>
      </div>
      {!signedIn && (
        <p className="mt-5 text-xs text-[var(--ink-2)]">
          <TrackedLink
            event="limit_cta_clicked"
            props={{ cta: "signup", prompt_id: promptId, locale }}
            href={`/${locale}/login`}
            className="font-medium text-black underline underline-offset-2 hover:text-[var(--accent)]"
          >
            {copy.signup}
          </TrackedLink>{" "}
          {copy.signupNote}
        </p>
      )}
    </section>
  );
}
