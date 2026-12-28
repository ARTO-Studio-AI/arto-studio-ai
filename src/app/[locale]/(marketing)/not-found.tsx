import { headers } from "next/headers";
import NotFoundBody from "@/components/NotFoundBody";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { LOCALE_HEADER } from "@/lib/seo";

/* 404 del sitio, dentro del layout de marketing (menu y footer). not-found no recibe params: el
 * idioma llega del proxy en x-locale. No subirlo a [locale]/: Next lo renderiza junto con cada
 * pagina de ese arbol, y headers() dejaria sin cache al catalogo. */
export default async function MarketingNotFound() {
  const fromProxy = (await headers()).get(LOCALE_HEADER);
  return <NotFoundBody locale={isLocale(fromProxy) ? fromProxy : DEFAULT_LOCALE} />;
}
