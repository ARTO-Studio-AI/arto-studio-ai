import { DELIVERABLES, SECTOR_LOCAL, TOOLS } from "./catalog-order";
import { FILTER_KEYS } from "./catalog-crawl";
import { AI_GROUPS, CATEGORY_STYLES, DIFFICULTY_STYLES } from "@/types/prompt";

/* Vistas del catalogo que salen de la cache (28 dic 2026, pedido de Alicia).
 *
 * Una pagina que lee searchParams no se puede guardar en cache. El proxy traduce /prompts?... a una
 * ruta interna con el filtro en el camino, y esa ruta si se guarda (ISR). La direccion que ve la
 * persona no cambia.
 *   - listado y un solo filtro, con su paginacion  ->  /prompts/vista/<filtro>/<valor>/<pagina>
 *   - busqueda por palabra o filtros combinados    ->  /prompts/buscar?...  (se calcula en el momento,
 *     tambien sin sesion y sin contador; son decenas de miles de combinaciones y no conviene guardarlas) */

export type ViewKey = Exclude<(typeof FILTER_KEYS)[number], "q">;
export const ALL_VIEW = "todo";
/** Tope de paginas en cache. Hoy el catalogo tiene menos de 150. */
export const MAX_CACHED_PAGE = 200;

/* Listas cerradas: un valor inventado no crea entradas nuevas en la cache. */
const VALUES: Record<ViewKey, readonly string[]> = {
  category: Object.keys(CATEGORY_STYLES),
  difficulty: Object.keys(DIFFICULTY_STYLES),
  tier: ["free", "pro"],
  group: Object.keys(AI_GROUPS),
  tool: TOOLS,
  deliverable: DELIVERABLES,
  sector: [SECTOR_LOCAL],
};

export interface CatalogParams extends Partial<Record<ViewKey | "q", string>> {
  page?: string;
}

/** Numero de pagina de la URL; cualquier cosa rara es la 1. */
export function pageNumber(raw: string | null | undefined): number {
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isSafeInteger(n) && n > 0 ? n : 1;
}

/** Ruta interna (sin idioma) que atiende esta consulta de /prompts. */
export function internalCatalogPath(params: URLSearchParams): string {
  const active = FILTER_KEYS.filter((key) => params.get(key)?.trim());
  const page = pageNumber(params.get("page"));
  if (active.length > 1 || active[0] === "q" || page > MAX_CACHED_PAGE) return "/prompts/buscar";
  if (active.length === 0) return `/prompts/vista/${ALL_VIEW}/${ALL_VIEW}/${page}`;
  const key = active[0] as ViewKey;
  const value = params.get(key) as string;
  return VALUES[key].includes(value) ? `/prompts/vista/${key}/${value}/${page}` : "/prompts/buscar";
}

/** Los parametros de una ruta /vista, o null si no es una de las que genera internalCatalogPath. */
export function parseView(filtro: string, valor: string, pagina: string): CatalogParams | null {
  const page = pageNumber(pagina);
  if (String(page) !== pagina || page > MAX_CACHED_PAGE) return null;
  if (filtro === ALL_VIEW) return valor === ALL_VIEW ? { page: pagina } : null;
  if (!Object.hasOwn(VALUES, filtro)) return null;
  const key = filtro as ViewKey;
  return VALUES[key].includes(valor) ? { [key]: valor, page: pagina } : null;
}

const LISTING = /^\/(es|en)\/prompts$/;
const INTERNAL = /^\/(es|en)\/prompts\/(?:vista|buscar)(?:\/|$)/;

/** true si es el listado publico (/es/prompts, /en/prompts). */
export function isCatalogListing(pathname: string): boolean {
  return LISTING.test(pathname.replace(/\/$/, ""));
}

/** true si alguien pide directo una ruta interna: el proxy la manda al listado. */
export function isInternalCatalogPath(pathname: string): boolean {
  return INTERNAL.test(pathname);
}
