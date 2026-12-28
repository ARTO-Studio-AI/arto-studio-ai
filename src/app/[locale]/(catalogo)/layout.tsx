import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import CatalogShell from "./prompts/CatalogShell";
import { CatalogSearch } from "./prompts/Personal";

/* Layout del listado publico de prompts. Sale de la cache compartida: aqui y en sus paginas no se
 * leen cookies, cabeceras ni sesion (docs/DECISIONES.md, 28 dic 2026). Lo personal lo pone
 * CatalogShell en el navegador. */
export default async function CatalogLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <CatalogShell locale={locale} nav={dict.nav} labels={dict.app_nav} footer={<Footer locale={locale} footer={dict.footer} />}>
      {/* CatalogView entrega dos bloques, order-1 (titulo y franja) y order-3 (filtros y lista). */}
      <div className="mx-auto flex max-w-6xl flex-col px-6 py-12">
        <CatalogSearch lang={locale} />
        {children}
      </div>
    </CatalogShell>
  );
}
