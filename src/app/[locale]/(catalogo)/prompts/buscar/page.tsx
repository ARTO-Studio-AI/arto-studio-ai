import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import type { CatalogParams } from "@/lib/catalog-views";
import { localeOf, pageMetadata } from "@/lib/seo";
import CatalogView from "../CatalogView";

/* Busqueda por palabra y filtros combinados. El proxy manda aqui esas consultas de /prompts. Se
 * calcula en cada visita con el indice en memoria, sin sesion y sin contador. */

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata("prompts", localeOf((await params).locale));
}

export default async function SearchCatalogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Un parametro repetido llega como lista: vale el primero.
  const sp = Object.fromEntries(
    Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  ) as CatalogParams;
  return <CatalogView locale={locale} sp={sp} cached={false} />;
}
