import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { localeOf, pageMetadata } from "@/lib/seo";
import { catalogChrome } from "../chrome";
import { SearchNotice } from "../SearchNotice";
import SearchView from "../SearchView";

/* Busqueda por palabra y filtros combinados. El proxy manda aqui esas consultas de /prompts. La
 * pagina es una sola por idioma y sale de la cache: no lee searchParams, y por eso ninguna consulta
 * la vuelve a ejecutar. La lista la arma SearchView en el navegador. */
export const dynamic = "force-static";
export const revalidate = 3600;
export const maxDuration = 15;

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata("prompts", localeOf((await params).locale));
}

export default async function SearchCatalogPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const chrome = await catalogChrome(locale);
  return (
    <Suspense fallback={<SearchNotice locale={locale} />}>
      <SearchView locale={locale} {...chrome} />
    </Suspense>
  );
}
