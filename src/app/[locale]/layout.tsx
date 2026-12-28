import { notFound } from "next/navigation";
import DocumentShell from "@/components/DocumentShell";
import { LOCALES, isLocale } from "@/i18n/config";

/* Locale gate: validate that the [locale] segment is one we actually ship.
 * Anything outside LOCALES 404s here rather than rendering a half-broken
 * page. We also pre-generate the static params so /en and /es are rendered
 * at build time (per-segment caching).
 *
 * Aqui se montan <html lang> y <body> (DocumentShell). No leer cookies ni cabeceras en
 * este layout: el catalogo en cache cuelga de el. */

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return <DocumentShell lang={locale}>{children}</DocumentShell>;
}
