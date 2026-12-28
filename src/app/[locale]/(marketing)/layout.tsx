import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PostHogProvider from "@/components/analytics/PostHogProvider";
import AppShell from "@/components/navigation/AppShell";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmailAsync } from "@/lib/auth";
import { isLocale, DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/* Layout for marketing routes only — homepage, pricing, skills, agents,
 * work, prompts, learn, login, account, collections, favorites, tools,
 * privacy, terms.
 *
 * /admin, /studio, /roast, /upgrade, /welcome keep their own layouts
 * because they ship a different nav/footer pattern AND they are NOT
 * under [locale]/ (they're not bilingual yet — admin/studio are
 * internal, /roast and /upgrade and /welcome are part of the legacy
 * API-key product flow).
 *
 * The catalog listing (/prompts) is NOT here: it is served from cache and has its
 * own layout in (catalogo), which reads the session in the browser.
 *
 * Server component so we can fetch the auth user from Supabase and
 * pass it down to the (client) Nav alongside the active locale, which
 * the LangSwitcher needs to render the current flag.
 */

export default async function MarketingLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  let userEmail: string | null = null;
  let userId: string | null = null;
  try {
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    userEmail = user?.email ?? null;
    userId = user?.id ?? null;
  } catch {
    // If Supabase env vars are missing during build, render as anonymous.
    userEmail = null;
  }

  // Admin status: ADMIN_EMAILS (D14).
  // Server-side check so the link never ships to non-admins.
  const isAdmin = await isAdminEmailAsync(userEmail);

  return (
    /* Marca ASAI v2.0 (11 nov 2026): todo el sitio va sobre lima. .asai-site activa el puente de
     * color de globals.css para las paginas que aun usan la escala zinc. */
    <div className="asai-site flex min-h-screen flex-col bg-[var(--bg)] text-black">
      <PostHogProvider userId={userId} />
      <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
        <Nav
          user={userEmail ? { email: userEmail } : null}
          locale={locale}
          nav={dict.nav}
          isAdmin={isAdmin}
        />
      </header>
      {userEmail ? (
        /* Con sesion: barra lateral y barra inferior por tipo de recurso (D28), salvo en la home. */
        <AppShell locale={locale} labels={dict.app_nav} footer={<Footer locale={locale} footer={dict.footer} />}>
          {children}
        </AppShell>
      ) : (
        <>
          <main className="flex-1">{children}</main>
          <Footer locale={locale} footer={dict.footer} />
        </>
      )}
    </div>
  );
}
