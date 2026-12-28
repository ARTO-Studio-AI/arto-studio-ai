import { t } from "@/lib/i18n";
import type { Locale } from "@/i18n/config";

const COPY = {
  es: { loading: "Buscando…", failed: "No pudimos cargar los resultados.", retry: "Intentar otra vez", noscript: "La búsqueda necesita JavaScript.", all: "Ver todo el catálogo" },
  en: { loading: "Searching…", failed: "We couldn't load the results.", retry: "Try again", noscript: "Search needs JavaScript.", all: "See the full catalog" },
};

/** Mientras llega el indice de la busqueda, o si no llego (con onRetry). */
export function SearchNotice({ locale, onRetry }: { locale: Locale; onRetry?: () => void }) {
  const copy = COPY[locale];
  return (
    <>
      <div className="order-1">
        <h1 className="text-h1">{t(locale).catalog}</h1>
      </div>
      <div className="order-3 mt-12 min-h-[60vh] text-[var(--ink-2)]">
        <p role="status">{onRetry ? copy.failed : copy.loading}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="mt-3 inline-flex min-h-[44px] items-center text-black underline">
            {copy.retry}
          </button>
        )}
        <noscript>
          <p>{copy.noscript} <a href={`/${locale}/prompts`}>{copy.all}</a></p>
        </noscript>
      </div>
    </>
  );
}
