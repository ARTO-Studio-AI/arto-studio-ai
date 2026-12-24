import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getAllLearnSlugs } from "@/lib/learn-pages";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config";
import { localizedPath, siteUrl } from "@/lib/seo";
import { getCatalog } from "@/lib/catalogo/efectivo";
import { EDIT_BUNDLE_PAGE } from "@/lib/edit-bundle/catalog";
import { getAllTutorials } from "@/lib/tutorials";
import { getModPage } from "@/lib/mod-pages";
import { getReviewPage, REVIEWS } from "@/lib/revisiones";
import { allSitemapPrompts } from "@/lib/sitemap-prompts";

const SITE_URL = siteUrl();

// Refresh the sitemap once an hour so new prompts get indexed without rebuilding.
export const revalidate = 3600;

type ChangeFreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: ChangeFreq;
  priority?: number;
  alternates?: { languages: Record<string, string> };
}

/* Absolute localized URL + hreflang alternates for a locale-less path. Keeps
 * the sitemap in sync with the <link rel="alternate"> tags every page ships. */
function localizedEntry(locale: Locale, path: string) {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `${SITE_URL}${localizedPath(l, path)}`;
  languages["x-default"] = `${SITE_URL}${localizedPath(DEFAULT_LOCALE, path)}`;
  return { url: `${SITE_URL}${localizedPath(locale, path)}`, alternates: { languages } };
}

const marketingPaths = (publishedSkills: readonly string[], modPages: readonly string[] = []) => [
  { path: "/", changeFrequency: "weekly" as ChangeFreq, priority: 1.0 },
  { path: "/pricing", changeFrequency: "monthly" as ChangeFreq, priority: 0.9 },
  { path: "/roast", changeFrequency: "monthly" as ChangeFreq, priority: 0.8 },
  { path: "/skills", changeFrequency: "weekly" as ChangeFreq, priority: 0.8 },
  { path: EDIT_BUNDLE_PAGE, changeFrequency: "weekly" as ChangeFreq, priority: 0.8 },
  // Solo los skills publicados (catalogo, 2026-11-05): coming_soon y hidden no se indexan.
  // Estado efectivo: manifiesto + /admin/skills, incluidos los subidos por admin.
  ...publishedSkills.map((slug) => ({ path: `/skills/${slug}`, changeFrequency: "monthly" as ChangeFreq, priority: 0.7 })),
  { path: "/mods", changeFrequency: "weekly" as ChangeFreq, priority: 0.7 },
  // Paginas de detalle de los mods publicados (18 nov 2026).
  ...modPages.map((slug) => ({ path: `/mods/${slug}`, changeFrequency: "monthly" as ChangeFreq, priority: 0.6 })),
  // Revisiones publicas que viven en creative (19 nov 2026, REA).
  ...REVIEWS.filter((r) => getReviewPage(r.slug)).map((r) => ({ path: r.href, changeFrequency: "monthly" as ChangeFreq, priority: 0.6 })),
  { path: "/agents", changeFrequency: "monthly" as ChangeFreq, priority: 0.7 },
  // Peticiones Pro (15 dic 2026): la pagina es publica; el formulario solo sale con Pro.
  { path: "/peticiones", changeFrequency: "monthly" as ChangeFreq, priority: 0.5 },
  { path: "/work", changeFrequency: "monthly" as ChangeFreq, priority: 0.7 },
  { path: "/prompts", changeFrequency: "daily" as ChangeFreq, priority: 0.9 },
  { path: "/learn", changeFrequency: "weekly" as ChangeFreq, priority: 0.8 },
  // Tutoriales (2026-11-05, D28): indice y cada tutorial.
  { path: "/tutoriales", changeFrequency: "weekly" as ChangeFreq, priority: 0.8 },
  ...getAllTutorials().map((t) => ({ path: `/tutoriales/${t.slug}`, changeFrequency: "monthly" as ChangeFreq, priority: 0.7 })),
  { path: "/tools", changeFrequency: "monthly" as ChangeFreq, priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly" as ChangeFreq, priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly" as ChangeFreq, priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const catalog = await getCatalog();
  const published = catalog.skills.filter((s) => s.status === "published").map((s) => s.slug);
  const modPages = catalog.mods.filter((m) => m.status === "published" && getModPage(m.slug, DEFAULT_LOCALE)).map((m) => m.slug);
  const paths = marketingPaths(published, modPages);

  // Marketing pages: cross-product of LOCALES × paths.
  const localized: SitemapEntry[] = LOCALES.flatMap((loc) =>
    paths.map((entry) => ({
      ...localizedEntry(loc, entry.path),
      lastModified: now,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
  );

  // /learn/[slug] — 12 hardcoded SEO landings + any Content Factory
  // blog posts that have been published, × 2 locales.
  const learnSlugs = await getAllLearnSlugs();
  const learnEntries: SitemapEntry[] = LOCALES.flatMap((loc) =>
    learnSlugs.map((slug) => ({
      ...localizedEntry(loc, `/learn/${slug}`),
      lastModified: now,
      changeFrequency: "weekly" as ChangeFreq,
      priority: 0.7,
    })),
  );

  // /prompts/[id] — pull list from Supabase, emit both locale variants.
  let promptEntries: SitemapEntry[] = [];
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      const supabase = createClient(url, key);
      const prompts = await allSitemapPrompts((from, to) =>
        supabase.from("prompts").select("id, updated_at").eq("is_published", true).order("id", { ascending: true }).range(from, to),
      );
      promptEntries = prompts.flatMap((p) =>
        LOCALES.map((loc) => ({
          // Sin alternates: cada ficha ya trae su hreflang en el HTML, y con ellos el archivo pesaba
          // 3.3 MB; una funcion de Vercel no responde mas de 4.5 MB.
          url: `${SITE_URL}${localizedPath(loc, `/prompts/${p.id}`)}`,
          lastModified: p.updated_at ? new Date(p.updated_at) : now,
          changeFrequency: "monthly" as ChangeFreq,
          priority: 0.5,
        })),
      );
    }
  } catch (error) {
    // En el build sale solo la parte fija. En una revalidacion se lanza: Next sigue sirviendo el
    // ultimo sitemap completo en vez de guardar una hora uno sin prompts.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("[sitemap] build sin prompts:", error instanceof Error ? error.message : error);
  }

  return [...localized, ...learnEntries, ...promptEntries];
}
