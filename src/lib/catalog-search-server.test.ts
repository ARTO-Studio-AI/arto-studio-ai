import { beforeEach, describe, expect, it, vi } from "vitest";

/* La cache compartida de Next, en memoria: guarda por argumentos y no guarda lo que lanza. */
const store = vi.hoisted(() => new Map<string, unknown>());
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => Promise<unknown>) => async (...args: unknown[]) => {
    const key = JSON.stringify(args);
    if (!store.has(key)) store.set(key, await fn(...args));
    return store.get(key);
  },
}));

const db = vi.hoisted(() => ({ rows: [] as { id: string }[], reads: 0 }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    const query = {
      from: () => query, select: () => query, eq: () => query, order: () => query,
      range: async (from: number, to: number) => {
        db.reads++;
        return { data: db.rows.slice(from, to + 1), error: null };
      },
    };
    return query;
  },
}));

const make = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `BR-${String(i).padStart(4, "0")}`, title_es: `Logo ${i}`, title_en: `Logo ${i}`, category: i % 2 ? "branding" : "video",
    subcategory: "x", ai_model: "claude", difficulty: "beginner", tier: i % 3 ? "pro" : "free", tags: [], is_featured: false, created_at: null,
  }));

/** Un arranque en frio: modulo nuevo, sin memoria propia. */
async function coldStart() {
  vi.resetModules();
  return import("./catalog-search-server");
}

beforeEach(() => {
  store.clear();
  db.rows = make(2500);
  db.reads = 0;
});

describe("indice del catalogo", () => {
  it("un arranque en frio con la cache llena no lee la base", async () => {
    expect((await (await coldStart()).loadCatalogPage({ tier: "free" }, "es")).total).toBe(834);
    expect(db.reads).toBe(3);
    for (let i = 0; i < 5; i++) await (await coldStart()).loadCatalogPage({ category: "video" }, "en");
    expect(db.reads).toBe(3);
  });
  it("junta los bloques sin repetir filas", async () => {
    const { catalogRows } = await coldStart();
    await catalogRows();
    store.set("[1]", db.rows.slice(999, 1999)); // el bloque se renovo despues de un alta
    const ids = (await catalogRows()).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("solo entrega las columnas de las tarjetas, nunca el texto del prompt", async () => {
    db.rows = make(3).map((row) => ({ ...row, prompt_es: "SECRETO", prompt_en: "SECRET", use_case: "x" }));
    const rows = await (await coldStart()).catalogRows();
    expect(Object.keys(rows[0]).sort()).toEqual(Object.keys(make(1)[0]).sort());
  });
  it("un catalogo de 1,000 exactos termina", async () => {
    db.rows = make(1000);
    expect(await (await coldStart()).catalogRows()).toHaveLength(1000);
  });
  it("un catalogo vacio es una falla y no se guarda", async () => {
    db.rows = [];
    const { catalogRows } = await coldStart();
    await expect(catalogRows()).rejects.toThrow("catalogo vacio");
    db.rows = make(3);
    expect(await catalogRows()).toHaveLength(3);
  });
});
