import Link from "next/link";
import { listPrompts } from "@/lib/supabase/queries";
import { browsePrompts, catalogFacets, searchPrompts } from "@/lib/catalog-search-server";
import {
  DELIVERABLE_LABEL, DELIVERABLES, LOCAL_LABEL, oneOf, SECTOR_LOCAL, TOOL_LABEL, TOOLS, type ListFilters,
} from "@/lib/catalog-order";
import { MAX_QUERY_LENGTH } from "@/lib/catalog-search";
import { catalogQuery } from "@/lib/catalog-crawl";
import { pageNumber, type CatalogParams } from "@/lib/catalog-views";
import ProUnlockBanner from "@/components/ProUnlockBanner";
import { getProPromptCount } from "@/lib/pro-count";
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
import type { Locale } from "@/i18n/config";
import { PublishList } from "./CatalogShell";
import { CatalogCards, MobileFilters, QuotaAndSignup, UnlessUnlimited } from "./Personal";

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

/* El listado, igual para todos (28 dic 2026): sin sesion, sin plan y sin contador. Lo pintan dos
 * paginas: vista/ (en cache) y buscar/ (al momento). Lo que cambia por persona esta en Personal.tsx.
 *
 * cached: la version que se guarda no usa la lista de respaldo. Si el indice falla, lanza: Next
 * conserva la ultima copia buena en vez de guardar una incompleta. */
export default async function CatalogView({ locale, sp, cached }: { locale: Locale; sp: CatalogParams; cached: boolean }) {
  // Bridge: the catalog's older i18n module uses a Lang alias that is
  // structurally identical to Locale. Pass it through.
  const lang: Lang = locale;
  const dict = t(lang);
  const page = pageNumber(sp.page);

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
          if (cached) throw error;
          console.error("[prompts] sin indice, lista por fecha:", error instanceof Error ? error.message : error);
          return listPrompts({ category: filters.category, difficulty: filters.difficulty, tier: filters.tier, aiGroup: filters.aiGroup, lang }, page);
        }),
    catalogFacets().catch((error) => {
      if (cached) throw error;
      return { tools: [], deliverables: [], local: false };
    }),
  ]);

  // Filtros activos sin q ni page, para que el campo de busqueda no los pierda.
  const activeFilters: Record<string, string> = {};
  for (const k of ["category", "difficulty", "tier", "group", "tool", "deliverable", "sector"] as const) {
    if (sp[k]) activeFilters[k] = sp[k] as string;
  }

  // Conteo real de prompts Pro (cache de una hora) para la franja.
  const proCount = await getProPromptCount();
  const proDict = getDictionary(locale).pro_unlock;

  /* Los enlaces del listado van sin prefetch: con el, abrir /prompts pedia al servidor mas de 80
   * listas y fichas que nadie habia tocado (27 dic 2026). */
  // qs() preserves filter state across links. Locale lives in the path,
  // not the query, so the language toggle moved to the Nav LangSwitcher.
  const qs = (overrides: CatalogParams) => {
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
    <>
      <PublishList q={q} filters={activeFilters} total={total} />
      <div className="order-1">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-h1">{dict.catalog}</h1>
            <p className="mt-1 font-mono text-sm text-[var(--ink-2)]">
              {total.toLocaleString()} {total === 1 ? "prompt" : "prompts"} · {dict.page_label(page, totalPages || 1)}
            </p>
          </div>
          <QuotaAndSignup locale={locale} />
        </div>
        <UnlessUnlimited>
          <ProUnlockBanner locale={locale} count={proCount} placement="catalog" className="mt-6" />
        </UnlessUnlimited>
      </div>

      <div className="order-3">
        {/* En celular los filtros van plegados: abiertos empujaban la primera tarjeta a unos 1,700 px. */}
        <MobileFilters label={dict.filters} count={activeCount}>{filterRows}</MobileFilters>
        <div className="mt-4 hidden space-y-3 rounded-[var(--radius-lg)] border border-[var(--line)] bg-white p-4 text-sm sm:block">
          {filterRows}
        </div>

        {prompts.length === 0 ? (
          <p className="mt-12 text-[var(--ink-2)]">{dict.no_match}</p>
        ) : (
          <CatalogCards
            prompts={prompts.map(({ id, title_en, title_es, category, ai_model, difficulty, tier, is_featured }) => ({
              id, title_en, title_es, category, ai_model, difficulty, tier, is_featured,
            }))}
            locale={locale}
            lockedTitle={proDict.card_locked_title}
            lockedLabel={proDict.card_locked}
          />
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
    </>
  );
}
