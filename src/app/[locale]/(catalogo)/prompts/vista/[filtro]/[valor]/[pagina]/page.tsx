import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { parseView } from "@/lib/catalog-views";
import { localeOf, pageMetadata } from "@/lib/seo";
import CatalogView from "../../../../CatalogView";

/* El listado en cache. Nadie entra por esta direccion: el proxy manda aqui /es/prompts y
 * /es/prompts?category=... (src/lib/catalog-views.ts). Se genera en la primera visita, no en el
 * build, y se renueva cada hora: un prompt nuevo tarda hasta una hora en salir en el listado (su
 * ficha sale de inmediato). */
export const revalidate = 3600;
/** Techo de espera: sin el, una base lenta dejaba la funcion colgada y cobrando mas de un minuto. */
export const maxDuration = 15;

interface Props {
  params: Promise<{ locale: string; filtro: string; valor: string; pagina: string }>;
}

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata("prompts", localeOf((await params).locale));
}

export default async function CachedCatalogPage({ params }: Props) {
  const { locale, filtro, valor, pagina } = await params;
  const sp = parseView(filtro, valor, pagina);
  if (!isLocale(locale) || !sp) notFound();
  return <CatalogView locale={locale} sp={sp} />;
}
