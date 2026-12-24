/* Prompts del sitemap (24 dic 2026). PostgREST corta cada respuesta en 1,000 filas aunque se pida
 * .limit(5000): el sitemap listaba 1,000 de 3,341 prompts. Aqui se pide por bloques, en orden
 * estable, hasta que un bloque llega incompleto. */

export const SITEMAP_BLOCK = 1000;
/** Tope de Google por archivo: 50,000 URL. Con 2 idiomas caben 24,000 prompts y las paginas fijas. */
export const SITEMAP_MAX_PROMPTS = 24_000;

export interface SitemapPrompt {
  id: string;
  updated_at: string | null;
}

export type SitemapPage = (from: number, to: number) => PromiseLike<{ data: SitemapPrompt[] | null; error: { message: string } | null }>;

/** Todos los prompts publicados. Lanza si un bloque falla: un sitemap a medias no debe reemplazar al bueno. */
export async function allSitemapPrompts(page: SitemapPage): Promise<SitemapPrompt[]> {
  const out: SitemapPrompt[] = [];
  while (out.length < SITEMAP_MAX_PROMPTS) {
    const { data, error } = await page(out.length, out.length + SITEMAP_BLOCK - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < SITEMAP_BLOCK) break;
  }
  if (out.length >= SITEMAP_MAX_PROMPTS) console.warn("[sitemap] tope de prompts: hay que partirlo con generateSitemaps");
  return out.slice(0, SITEMAP_MAX_PROMPTS);
}
