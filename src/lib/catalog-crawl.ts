/* Rastreo del catalogo (27 dic 2026). Los filtros de /prompts se combinan entre si y cada combinacion
 * es una URL: sin freno, un rastreador puede pedir decenas de miles de listas iguales, y cada una son
 * dos invocaciones en Vercel (proxy y pagina). Las fichas entran al buscador por el sitemap, asi que
 * las combinaciones no aportan nada. Un solo filtro y la paginacion siguen abiertos. */

/** Orden fijo de los filtros en la URL: la misma combinacion da siempre la misma direccion. */
export const FILTER_KEYS = ["category", "difficulty", "tier", "group", "tool", "deliverable", "sector", "q"] as const;

/** Query del listado en orden fijo, sin vacios y sin page=1. */
export function catalogQuery(values: Partial<Record<(typeof FILTER_KEYS)[number] | "page", string | undefined>>): string {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = values[key];
    if (value) params.set(key, value);
  }
  if (values.page && values.page !== "1") params.set("page", values.page);
  return params.toString();
}

/** Reglas de robots.txt: un filtro que va despues de otro parametro es una combinacion. */
export const ROBOTS_FILTER_COMBOS = FILTER_KEYS.map((key) => `/*/prompts?*&${key}=`);

/* Rastreadores que se identifican. Fuera quedan los telefonos Cubot, los que arman la vista previa de
 * una liga compartida, los que abren una liga porque una persona lo pidio y la revision de anuncios. */
const CRAWLER = /(?<!cu)bot\b|crawler|spider/i;
const ALLOWED = /twitterbot|linkedinbot|slackbot|telegrambot|discordbot|pinterestbot|redditbot|mastodon|chatgpt-user|adsbot-google/i;

/** true si un rastreador pide el listado con dos o mas filtros combinados. */
export function isCrawlerOnFilterCombo(pathname: string, params: URLSearchParams, userAgent: string | null): boolean {
  if (!/^\/(?:es|en)\/prompts\/?$/.test(pathname)) return false;
  if (FILTER_KEYS.filter((key) => params.get(key)).length < 2) return false;
  return !!userAgent && CRAWLER.test(userAgent) && !ALLOWED.test(userAgent);
}
