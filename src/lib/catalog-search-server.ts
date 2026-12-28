/* Carga del indice del catalogo (D28, 2026-10-23). Solo servidor.
 *
 * Lee las columnas de las tarjetas de los prompts publicados, nunca prompt_en ni prompt_es. Va con
 * service role, como getPrompt(), porque la anon key no lee prompts desde la migracion 0017; por eso
 * el filtro de publicados va explicito.
 *
 * Las filas viven en la cache compartida por una hora (28 dic 2026). Antes cada instancia nueva leia
 * la tabla completa: en una rafaga, 279 instancias la leyeron a la vez y la base se atoro. Van en
 * bloques de 1,000 porque es el tope de PostgREST y porque Next no guarda mas de 2 MB por entrada. */
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { catalogPage } from "./catalog-page";
import { buildIndex, type CatalogIndex, type CatalogRow } from "./catalog-search";
import type { CatalogParams } from "./catalog-views";

const TTL_MS = 10 * 60 * 1000;
const BLOCK = 1000;
/* Lo unico que sale al navegador en /api/catalogo/v1. Nunca el texto del prompt. */
const COLUMNS = [
  "id", "title_en", "title_es", "category", "subcategory", "ai_model", "difficulty", "tier", "tags", "is_featured", "created_at",
] as const;

async function readBlock(block: number): Promise<CatalogRow[]> {
  const { data, error } = await createAdminClient()
    .from("prompts")
    .select(COLUMNS.join(", "))
    .eq("is_published", true)
    .order("id", { ascending: true })
    .range(block * BLOCK, (block + 1) * BLOCK - 1);
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as unknown as Record<string, unknown>[]).map(
    (row) => Object.fromEntries(COLUMNS.map((column) => [column, row[column]])) as unknown as CatalogRow,
  );
  // Un catalogo vacio es una falla: se lanza para no guardarlo una hora.
  if (block === 0 && rows.length === 0) throw new Error("catalogo vacio");
  return rows;
}

const cachedBlock = unstable_cache(readBlock, ["catalog-index-v1"], { revalidate: 3600, tags: ["catalog-index"] });

/** Todas las filas publicadas. */
export async function catalogRows(): Promise<CatalogRow[]> {
  // Por id: los bloques se renuevan por separado y una fila puede quedar en dos.
  const rows = new Map<string, CatalogRow>();
  for (let block = 0; ; block++) {
    const part = await cachedBlock(block);
    for (const row of part) rows.set(row.id, row);
    if (part.length < BLOCK) return [...rows.values()];
  }
}

let cached: { index: CatalogIndex; at: number } | null = null;
let inflight: Promise<CatalogIndex> | null = null;

async function getIndex(): Promise<CatalogIndex> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.index;
  if (!inflight) {
    inflight = catalogRows()
      .then((rows) => {
        const index = buildIndex(rows);
        cached = { index, at: Date.now() };
        return index;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export async function loadCatalogPage(sp: CatalogParams, lang: "es" | "en") {
  return catalogPage(await getIndex(), sp, lang);
}
