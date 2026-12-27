import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies, headers } from "next/headers";
import { listPrompts } from "@/lib/supabase/queries";
import { browsePrompts, catalogFacets, searchPrompts } from "@/lib/catalog-search-server";
import {
  DELIVERABLE_LABEL, DELIVERABLES, LOCAL_LABEL, oneOf, SECTOR_LOCAL, TOOL_LABEL, TOOLS, type ListFilters,
} from "@/lib/catalog-order";
import { MAX_QUERY_LENGTH } from "@/lib/catalog-search";
import { catalogQuery } from "@/lib/catalog-crawl";
import { createClient } from "@/lib/supabase/server";
import { getSubject, getUsed, isUnlimitedTier } from "@/lib/prompt-limit";
import PromptQuota from "@/components/PromptQuota";
import ProUnlockBanner from "@/components/ProUnlockBanner";
import PromptCard from "@/components/PromptCard";
import { getProPromptCount } from "@/lib/pro-count";
import { isAdminEmailAsync } from "@/lib/auth";
import { getDictionary } from "@/i18n/dictionaries";
import {
  CATEGORY_STYLES,
  DIFFICULTY_STYLES,
  TIER_STYLES,
  VERTICALS,
  type AiGroup,
  type Category,
  type Difficulty,
  type Tier,
} from "@/types/prompt";
import {
  t,
  type Lang,
  DIFFICULTY_LABEL_ES,
  VERTICAL_LABEL_ES,
} from "@/lib/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { localeOf, pageMetadata } from "@/lib/seo";
import SmartSearch from "./SmartSearch";
import KeywordSearch from "./KeywordSearch";

const CATEGORIES: Category[] = [
  "branding","graphic_design","copywriting","photography","video","ux_ui","illustration","marketing","music","architecture","fashion","creative_productivity",
];
const DIFFICULTIES: Difficulty[] = ["beginner","intermediate","advanced","expert"];
const TIERS: Tier[] = ["free","pro"];

/* Pildoras de filtro (H-70, D28): solo la activa va rellena; las demas en contorno. En celular
 * miden 44 px de alto para el dedo; desde sm vuelven a su tamano compacto. */
const PILL = "inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1 text-xs sm:min-h-0";
const PILL_ACTIVE = `${PILL} bg-black font-semibold text-white`;
const PILL_OUTLINE = `${PILL} border border-black/30 bg-white text-black hover:border-black`;

interface SearchParams {
  category?: string;
  difficulty?: string;
  tier?: string;
  group?: string; // enlaces viejos: ya no hay pildora, el filtro sigue funcionando
  tool?: string;
  deliverable?: string;
  sector?: string;
  q?: string;
  page?: string;
}

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata("prompts", localeOf(locale));
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  // Bridge: the catalog's older i18n module uses a Lang alias that is
  // structurally identical to Locale. Pass it through.
  const lang: Lang = locale;
  const dict = t(lang);

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || "1", 10));

  const q = (sp.q ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  const filters: ListFilters = {
    category: sp.category as Category | undefined,
    difficulty: sp.difficulty as Difficulty | undefined,
    tier: sp.tier as Tier | undefined,
    aiGroup: sp.group as AiGroup | undefined,
    tool: oneOf(TOOLS, sp.tool),
    deliverable: oneOf(DELIVERABLES, sp.deliverable),
    local: sp.sector === SECTOR_LOCAL,
  };
  /* Todo sale del indice en memoria: la busqueda (acentos, ambos idiomas, errores de dedo) y el orden
   * de catalog-order.ts. Si no se puede cargar, la lista sale de la base por fecha. */
  const [{ prompts, total, totalPages }, facets] = await Promise.all([
    q
      ? searchPrompts(q, filters, lang, page)
      : browsePrompts(filters, page).catch((error) => {
          console.error("[prompts] sin indice, lista por fecha:", error instanceof Error ? error.message : error);
          return listPrompts({ category: filters.category, difficulty: filters.difficulty, tier: filters.tier, aiGroup: filters.aiGroup, lang }, page);
        }),
    catalogFacets().catch(() => ({ tools: [], deliverables: [], local: false })),
  ]);

  // Filtros activos sin q ni page, para que el campo de busqueda no los pierda.
  const activeFilters: Record<string, string> = {};
  for (const k of ["category", "difficulty", "tier", "group", "tool", "deliverable", "sector"] as const) {
    if (sp[k]) activeFilters[k] = sp[k] as string;
  }

  /* Indicador del contador free (D7): "Te quedan N de 3 prompts hoy". Solo
   * para free y anonimos; el listado en si no cuenta como apertura. */
  let quotaUsed: number | null = null;
  let signedIn = false;
  // Pro, enterprise, grants y admins ya tienen todo: no ven franja ni candados (D28, 2026-11-05).
  let viewerUnlimited = false;
  try {
    const sb = await createClient();
    const { data: { user } } = await sb.auth.getUser();
    signedIn = !!user;
    let tier: string | null = null;
    if (user) {
      const { data: profile } = await sb.from("profiles").select("tier").eq("id", user.id).maybeSingle();
      tier = (profile?.tier as string | null) ?? "free";
      viewerUnlimited = isUnlimitedTier(tier) || (await isAdminEmailAsync(user.email));
    }
    // Free y sin sesion comparten el contador de 3 al dia (2026-12-24).
    if (!isUnlimitedTier(tier)) {
      const [cookieStore, hdrs] = await Promise.all([cookies(), headers()]);
      const subject = getSubject({
        vid: cookieStore.get("asai_vid")?.value,
        userId: user?.id,
        ip: hdrs.get("x-forwarded-for") ?? hdrs.get("x-real-ip"),
      });
      quotaUsed = await getUsed(subject);
    }
  } catch {
    quotaUsed = null;
  }

  // Conteo real de prompts Pro (cache de una hora) para la franja; solo si se va a pintar.
  const proCount = viewerUnlimited ? null : await getProPromptCount();
  const proDict = getDictionary(locale).pro_unlock;

  /* Los enlaces del listado van sin prefetch: con el, abrir /prompts pedia al servidor mas de 80
   * listas y fichas que nadie habia tocado (27 dic 2026). */
  // qs() preserves filter state across links. Locale lives in the path,
  // not the query, so the language toggle moved to the Nav LangSwitcher.
  const qs = (overrides: Partial<SearchParams>) => {
    const query = catalogQuery({ ...sp, ...overrides });
    return query ? `/${locale}/prompts?${query}` : `/${locale}/prompts`;
  };

  const labelCategory = (c: Category): string =>
    lang === "es" ? VERTICAL_LABEL_ES[c] ?? VERTICALS[c].label_en : VERTICALS[c].label_en;
  const labelDifficulty = (d: Difficulty): string =>
    lang === "es" ? DIFFICULTY_LABEL_ES[d] ?? DIFFICULTY_STYLES[d].label : DIFFICULTY_STYLES[d].label;
  const pill = (key: "tool" | "deliverable" | "sector", value: string, label: string) => {
    const active = sp[key] === value;
    return (
      <Link key={value} prefetch={false} rel="nofollow" href={qs({ [key]: active ? "" : value, page: "1" })} className={active ? PILL_ACTIVE : PILL_OUTLINE} aria-current={active ? "true" : undefined}>
        {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
        {label}
      </Link>
    );
  };

  const activeCount = Object.keys(activeFilters).length;
  // Mismas filas en celular (plegadas) y en escritorio (a la vista).
  const filterRows = (
    <>
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-[var(--ink-2)]">{dict.category}</span>
          {CATEGORIES.map((v) => {
            const active = sp.category === v;
            const style = CATEGORY_STYLES[v];
            const next = qs({ category: active ? "" : v, page: "1" });
            const cls = active ? PILL_ACTIVE : `${PILL} ${style.chip} hover:bg-[var(--lime)]`;
            return (
              <Link key={v} prefetch={false} rel="nofollow" href={next} className={cls} aria-current={active ? "true" : undefined}>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                {labelCategory(v)}
              </Link>
            );
          })}
          {facets.local && pill("sector", SECTOR_LOCAL, LOCAL_LABEL[lang])}
        </div>

        {facets.deliverables.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-[var(--ink-2)]">{dict.deliverable}</span>
            {facets.deliverables.map((d) => pill("deliverable", d, DELIVERABLE_LABEL[d][lang]))}
          </div>
        )}

        {facets.tools.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-24 shrink-0 text-[var(--ink-2)]">{dict.ai_tool}</span>
            {facets.tools.map((x) => pill("tool", x, TOOL_LABEL[x]))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-[var(--ink-2)]">{dict.difficulty}</span>
          {DIFFICULTIES.map((v) => {
            const active = sp.difficulty === v;
            const next = qs({ difficulty: active ? "" : v, page: "1" });
            const dots = DIFFICULTY_STYLES[v].dots;
            return (
              <Link key={v} prefetch={false} rel="nofollow" href={next} className={active ? PILL_ACTIVE : PILL_OUTLINE} aria-current={active ? "true" : undefined}>
                {active ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= dots ? "bg-black" : "bg-black/20"}`} />
                    ))}
                  </span>
                )}
                {labelDifficulty(v)}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-[var(--ink-2)]">{dict.tier}</span>
          {TIERS.map((v) => {
            const active = sp.tier === v;
            const style = TIER_STYLES[v];
            const next = qs({ tier: active ? "" : v, page: "1" });
            const cls = active ? PILL_ACTIVE : PILL_OUTLINE;
            return (
              <Link key={v} prefetch={false} rel="nofollow" href={next} className={cls} aria-current={active ? "true" : undefined}>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                {style.label}
              </Link>
            );
          })}
        </div>

        {(activeCount > 0 || sp.q) && (
          <div>
            <Link prefetch={false} href={qs({ category: "", difficulty: "", tier: "", group: "", tool: "", deliverable: "", sector: "", q: "", page: "1" })} className="inline-flex min-h-[44px] items-center text-xs text-[var(--ink-2)] underline sm:min-h-0">
              {dict.clear_filters}
            </Link>
          </div>
        )}
    </>
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-h1">{dict.catalog}</h1>
          <p className="mt-1 font-mono text-sm text-[var(--ink-2)]">
            {total.toLocaleString()} {total === 1 ? "prompt" : "prompts"} · {dict.page_label(page, totalPages || 1)}
          </p>
        </div>
        {quotaUsed !== null && <PromptQuota locale={locale} used={quotaUsed} />}
        {!signedIn && (
          <Link
            href={`/${locale}/login?next=${encodeURIComponent(`/${locale}/prompts`)}`}
            className="inline-flex items-center gap-2 rounded-full border border-black/30 bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:border-black"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            {locale === "es" ? "Crea tu cuenta gratis para guardar tus favoritos" : "Create your free account to save your favorites"}
          </Link>
        )}
      </div>

      {!viewerUnlimited && (
        <ProUnlockBanner locale={locale} count={proCount} placement="catalog" className="mt-6" />
      )}

      <div className="mt-6">
        <KeywordSearch lang={lang} q={q} filters={activeFilters} resultsCount={total} />
      </div>

      <div className="mt-4"><SmartSearch lang={lang} /></div>

      {/* En celular los filtros van plegados: abiertos empujaban la primera tarjeta a unos 1,700 px. */}
      <details className="group mt-4 rounded-[var(--radius-lg)] border border-[var(--line)] bg-white text-sm sm:hidden">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 font-medium [&::-webkit-details-marker]:hidden">
          <span>
            {dict.filters}
            {activeCount > 0 && <span className="ml-2 rounded-full bg-black px-2 py-0.5 text-xs text-white">{activeCount}</span>}
          </span>
          <span aria-hidden="true" className="transition group-open:rotate-180">↓</span>
        </summary>
        <div className="space-y-3 border-t border-[var(--line)] p-4">{filterRows}</div>
      </details>
      <div className="mt-4 hidden space-y-3 rounded-[var(--radius-lg)] border border-[var(--line)] bg-white p-4 text-sm sm:block">
        {filterRows}
      </div>

      {prompts.length === 0 ? (
        <p className="mt-12 text-[var(--ink-2)]">{dict.no_match}</p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {prompts.map((p) => (
            <li key={p.id}>
              <PromptCard
                prompt={p}
                locale={locale}
                locked={p.tier !== "free" && !viewerUnlimited}
                lockedTitle={proDict.card_locked_title}
                lockedLabel={proDict.card_locked}
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-between text-sm">
          <Link
            prefetch={false}
            href={qs({ page: String(Math.max(1, page - 1)) })}
            className={`rounded-[var(--radius-sm)] border border-black/30 px-3 py-1.5 ${page === 1 ? "pointer-events-none opacity-40" : "hover:border-black"}`}
          >{dict.previous}</Link>
          <span className="text-[var(--ink-2)]">{dict.page_label(page, totalPages)}</span>
          <Link
            prefetch={false}
            href={qs({ page: String(Math.min(totalPages, page + 1)) })}
            className={`rounded-[var(--radius-sm)] border border-black/30 px-3 py-1.5 ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:border-black"}`}
          >{dict.next}</Link>
        </nav>
      )}
    </div>
  );
}
