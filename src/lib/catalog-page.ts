import type { AiGroup, Category, Difficulty, Tier } from "@/types/prompt";
import { availableFacets, DELIVERABLES, matchesFilters, oneOf, orderCatalog, SECTOR_LOCAL, TOOLS, type ListFilters } from "./catalog-order";
import { MAX_QUERY_LENGTH, searchCatalog, type CatalogIndex } from "./catalog-search";
import { pageNumber, type CatalogParams } from "./catalog-views";

/* Una pagina del catalogo a partir del indice. Logica pura: la usan el servidor (vistas en cache) y el
 * navegador (busqueda y filtros combinados), para que las dos den la misma lista. */

export const PER_PAGE = 24;

type Facets = ReturnType<typeof availableFacets>;
const facetsOf = new WeakMap<CatalogIndex, Facets>();

/** Filtros que tienen prompts. Se calcula una vez por indice. */
function facets(index: CatalogIndex): Facets {
  let found = facetsOf.get(index);
  if (!found) {
    found = availableFacets(index.rows.map((r) => r.row));
    facetsOf.set(index, found);
  }
  return found;
}

export function catalogPage(index: CatalogIndex, sp: CatalogParams, lang: "es" | "en") {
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
  const all = q
    ? searchCatalog(index, q, {}, lang).filter((r) => matchesFilters(r, filters))
    : orderCatalog(index.rows.map((r) => r.row), filters);
  const from = (page - 1) * PER_PAGE;
  return {
    q,
    page,
    // Solo lo que pinta la tarjeta.
    prompts: all.slice(from, from + PER_PAGE).map(({ id, title_en, title_es, category, ai_model, difficulty, tier, is_featured }) => ({
      id, title_en, title_es, category, ai_model, difficulty, tier, is_featured,
    })),
    total: all.length,
    totalPages: Math.ceil(all.length / PER_PAGE),
    facets: facets(index),
  };
}

export type CatalogPage = ReturnType<typeof catalogPage>;
