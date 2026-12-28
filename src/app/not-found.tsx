import DocumentShell from "@/components/DocumentShell";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import NotFoundBody from "@/components/NotFoundBody";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/* 404 global: solo rutas fuera de [locale] (/admin/lo-que-sea). Las de /es y /en caen en
 * (marketing)/[...rest]. Next lo renderiza junto con cada pagina: no leer cookies ni cabeceras. */
export default function GlobalNotFound() {
  const dict = getDictionary(DEFAULT_LOCALE);
  return (
    <DocumentShell lang={DEFAULT_LOCALE}>
      <div className="asai-site flex min-h-screen flex-col bg-[var(--bg)] text-black">
        <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
          <Nav user={null} locale={DEFAULT_LOCALE} nav={dict.nav} />
        </header>
        <main className="flex flex-1 flex-col">
          <NotFoundBody locale={DEFAULT_LOCALE} />
        </main>
        <Footer locale={DEFAULT_LOCALE} footer={dict.footer} />
      </div>
    </DocumentShell>
  );
}
