import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PromptCard from "@/components/PromptCard";
import TutorialCover from "@/components/TutorialCover";
import SkillCard from "@/components/edit-bundle/SkillCard";
import { Badge, Button, Card } from "@/components/ui";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { isAdminEmailAsync } from "@/lib/auth";
import { getCatalog } from "@/lib/catalogo/efectivo";
import { latestTutorial, recentMods, recentSkills, selectWeekPrompts } from "@/lib/inicio";
import { getInicioPrompts } from "@/lib/inicio-server";
import { getModPage } from "@/lib/mod-pages";
import { formatModDate } from "@/lib/mods";
import { isUnlimitedTier } from "@/lib/prompt-limit";
import { localeOf, pageMetadata } from "@/lib/seo";
import { getFeaturedPrompts } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { TUTORIALS_UI, TUTORIAL_TOOLS, getAllTutorials } from "@/lib/tutorials";
import type { Prompt } from "@/types/prompt";
import HomeSearch from "../HomeSearch";

/* /inicio: «que hay nuevo esta semana» para quien tiene cuenta (D28, 30 nov 2026).
 *
 * Es el destino de «Lo nuevo» en la barra lateral y en el menu de celular (src/lib/app-nav.ts).
 * Todo sale de datos reales: prompts por created_at (cache de una hora, inicio-server.ts),
 * destacados con getFeaturedPrompts como la home, skills y mods del catalogo efectivo (el mismo
 * que /skills y /mods, con lo que se cambie en /admin/skills) y el tutorial con publishedAt mas
 * reciente. La logica de que cuenta como «esta semana» vive en src/lib/inicio.ts, con pruebas.
 *
 * No redirige al login: sin sesion la pagina se ve igual pero sin la barra lateral, y las
 * tarjetas Pro salen con candado como en /prompts. Desde el 30 nov 2026 es tambien el destino
 * por defecto despues de iniciar sesion (src/lib/post-login.ts). noindex y fuera del sitemap. */

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("inicio", localeOf(locale));
}

export default async function InicioPage({ params }: Props) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = getDictionary(locale);
  const t = dict.inicio;
  const proDict = dict.pro_unlock;
  const tut = TUTORIALS_UI[locale];
  const lp = (p: string) => `/${locale}${p.startsWith("/") ? p : "/" + p}`;
  const fmt = (n: number) => n.toLocaleString(locale === "es" ? "es-MX" : "en-US");
  const now = new Date();

  const [promptsRes, featuredRes, catalogRes, viewerRes] = await Promise.allSettled([
    getInicioPrompts(),
    getFeaturedPrompts(6),
    getCatalog(),
    viewerHasEverything(),
  ]);

  // Pro, enterprise, grants y admins no ven candados, igual que en /prompts.
  const viewerUnlimited = viewerRes.status === "fulfilled" && viewerRes.value;
  const inicioPrompts = promptsRes.status === "fulfilled" ? promptsRes.value : null;
  const week = inicioPrompts ? selectWeekPrompts(inicioPrompts.recent, inicioPrompts.weekTotal, now) : null;
  const featured: Prompt[] = featuredRes.status === "fulfilled" ? featuredRes.value : [];
  const catalog = catalogRes.status === "fulfilled" ? catalogRes.value : null;
  const skills = catalog ? recentSkills(catalog.publicSkills(), 5) : [];
  const mods = catalog ? recentMods(catalog.publicMods(), 3) : [];
  const tutorial = latestTutorial(getAllTutorials());

  const card = (p: Prompt) => (
    <li key={p.id}>
      <PromptCard
        prompt={p}
        locale={locale}
        locked={p.tier !== "free" && !viewerUnlimited}
        lockedTitle={proDict.card_locked_title}
        lockedLabel={proDict.card_locked}
      />
    </li>
  );

  const weekLine = !week
    ? null
    : !week.filled
      ? week.weekTotal === 1
        ? t.week_count_one
        : t.week_count_other.replace("{n}", fmt(week.weekTotal))
      : week.weekTotal === 0
        ? t.recent_note_zero
        : t.recent_note_some.replace("{n}", fmt(week.weekTotal));

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <header className="max-w-3xl">
        <p className="text-eyebrow text-[var(--ink-2)]">{t.eyebrow}</p>
        <h1 className="text-h1 mt-3">{t.h1}</h1>
        <span className="accent-rule mt-4" />
        <p className="mt-4 max-w-2xl text-[var(--ink-2)]">{t.sub}</p>
      </header>

      {/* Buscador: el mismo de la home, en su panel negro (form GET a /prompts?q=). */}
      <section className="asai-dark mt-10 grid gap-4 rounded-[24px] bg-black p-6 text-white sm:p-10" aria-labelledby="inicio-search">
        <h2 id="inicio-search" className="text-h2 text-white">{t.search_h2}</h2>
        <HomeSearch locale={locale} label={t.search_label} placeholder={t.search_placeholder} button={t.search_button} />
        <Link href={lp("/prompts#catalog-q")} className="text-sm text-white underline underline-offset-4 hover:text-[var(--lime)]">
          {t.smart_search_link}
        </Link>
      </section>

      {/* Prompts de la semana; si son menos de seis, se completa y el titulo lo dice. */}
      <section className="mt-16" aria-labelledby="inicio-week">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="inicio-week" className="text-h2">{week?.filled ? t.recent_h2 : t.week_h2}</h2>
            {weekLine && <p className="mt-1 font-mono text-sm text-[var(--ink-2)]">{weekLine}</p>}
          </div>
          <Link href={lp("/prompts")} className="text-sm font-medium text-black underline-offset-4 hover:underline">
            {t.see_catalog}
          </Link>
        </div>
        {week && week.items.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{week.items.map(card)}</ul>
        ) : (
          <p className="mt-6 text-sm text-[var(--ink-2)]">{t.unavailable}</p>
        )}
      </section>

      {featured.length > 0 && (
        <section className="mt-16" aria-labelledby="inicio-featured">
          <h2 id="inicio-featured" className="text-h2">{t.featured_h2}</h2>
          <p className="mt-1 text-sm text-[var(--ink-2)]">{t.featured_sub}</p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map(card)}</ul>
        </section>
      )}

      {(skills.length > 0 || mods.length > 0) && (
        <section className="mt-16" aria-labelledby="inicio-catalog">
          <h2 id="inicio-catalog" className="text-h2">{t.catalog_h2}</h2>

          {skills.length > 0 && (
            <div className="mt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-eyebrow text-[var(--ink-2)]">{t.skills_label}</p>
                <Link href={lp("/skills")} className="text-sm font-medium text-black underline-offset-4 hover:underline">
                  {t.see_skills}
                </Link>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {skills.map((skill) => (
                  <SkillCard key={skill.slug} skill={skill} locale={locale} t={dict.edit_bundle} now={now} />
                ))}
              </div>
            </div>
          )}

          {mods.length > 0 && (
            <div className="mt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-eyebrow text-[var(--ink-2)]">{t.mods_label}</p>
                <Link href={lp("/mods")} className="text-sm font-medium text-black underline-offset-4 hover:underline">
                  {t.see_mods}
                </Link>
              </div>
              {/* Version corta de la tarjeta de /mods: mismo encabezado y linea, sin la lista revisada. */}
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {mods.map((mod) => {
                  const c = mod.copy[locale];
                  const detail = getModPage(mod.slug, locale) ? lp(`/mods/${mod.slug}`) : lp("/mods");
                  return (
                    <Card key={mod.slug} padding="sm" className="flex flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="font-mono text-xs font-medium text-zinc-400">{mod.code}</span>
                          <h3 className="truncate text-lg font-bold">{mod.name}</h3>
                        </div>
                        <Badge tone="live">{dict.mods.status_published}</Badge>
                      </div>
                      <p className="mt-3 font-medium text-zinc-800">{c.tagline}</p>
                      <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{c.what}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                        <span className="font-mono text-xs text-zinc-400">
                          {t.mod_released} {formatModDate(mod.releaseDate, locale)}
                        </span>
                        <Button href={detail} variant="secondary" size="sm">{t.mod_details}</Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {tutorial && (
        <section className="mt-16" aria-labelledby="inicio-tutorial">
          <h2 id="inicio-tutorial" className="text-h2">{t.tutorial_h2}</h2>
          <Card href={lp(`/tutoriales/${tutorial.slug}`)} padding="none" className="group mt-6 overflow-hidden">
            <div className="grid md:grid-cols-2">
              <TutorialCover
                code={tutorial.code}
                word={tutorial.copy[locale].coverWord}
                steps={tutorial.steps.length}
                className="border-b border-zinc-200 md:border-b-0 md:border-r"
              />
              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-eyebrow text-zinc-500">
                  {tut.level[tutorial.level]} · {tutorial.readingMinutes} {tut.minutes}
                </p>
                <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.02em] text-zinc-900">
                  {tutorial.copy[locale].title}
                </h3>
                <p className="mt-2 line-clamp-4 text-sm text-zinc-600">{tutorial.copy[locale].summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tutorial.tools.map((tool) => (
                    <Badge key={tool}>{TUTORIAL_TOOLS[tool].label}</Badge>
                  ))}
                </div>
                <p className="mt-auto pt-5 text-sm font-medium text-zinc-900 group-hover:underline">{t.tutorial_cta}</p>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Guias y articulos: se quedan en /learn, que se refresca cada 60 s. */}
      <Card href={lp("/learn")} className="group mt-16" padding="md" highlight>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-eyebrow text-zinc-500">{t.learn_eyebrow}</p>
            <h2 className="mt-2 text-xl font-extrabold leading-tight tracking-[-0.02em] text-zinc-900">{t.learn_h2}</h2>
            <p className="mt-2 max-w-xl text-sm text-zinc-600">{t.learn_body}</p>
          </div>
          <span className="shrink-0 text-sm font-medium text-zinc-900 group-hover:underline">{t.learn_cta}</span>
        </div>
      </Card>
    </div>
  );
}

/* Mismo criterio que /prompts: Pro, enterprise, grants y admins ven todo sin candado. Sin
 * sesion o si falla la lectura, false (candado), que es lo seguro. Solo lee la sesion. */
async function viewerHasEverything(): Promise<boolean> {
  const sb = await createClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return false;
  const { data: profile } = await sb.from("profiles").select("tier").eq("id", user.id).maybeSingle();
  const tier = (profile?.tier as string | null) ?? "free";
  return isUnlimitedTier(tier) || (await isAdminEmailAsync(user.email));
}
