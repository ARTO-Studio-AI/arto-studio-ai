import ProUnlockBanner from "@/components/ProUnlockBanner";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProPromptCount } from "@/lib/pro-count";

/** Lo del listado que se arma en el servidor: la franja de Pro (conteo con cache de una hora) y los textos del candado. */
export async function catalogChrome(locale: Locale) {
  const pro = getDictionary(locale).pro_unlock;
  return {
    banner: <ProUnlockBanner locale={locale} count={await getProPromptCount()} placement="catalog" className="mt-6" />,
    lockedTitle: pro.card_locked_title,
    lockedLabel: pro.card_locked,
  };
}
