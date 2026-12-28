import { loadCatalogPage } from "@/lib/catalog-search-server";
import type { CatalogParams } from "@/lib/catalog-views";
import type { Locale } from "@/i18n/config";
import CatalogBody from "./CatalogBody";
import { catalogChrome } from "./chrome";

/* El listado que sale de la cache, igual para todos (28 dic 2026): sin sesion, sin plan y sin
 * contador. Lo que cambia por persona esta en Personal.tsx. Si el indice falla, lanza: Next conserva
 * la ultima copia buena en vez de guardar una incompleta. */
export default async function CatalogView({ locale, sp }: { locale: Locale; sp: CatalogParams }) {
  const [data, chrome] = await Promise.all([loadCatalogPage(sp, locale), catalogChrome(locale)]);
  return <CatalogBody locale={locale} sp={sp} data={data} {...chrome} />;
}
