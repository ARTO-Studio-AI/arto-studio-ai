import { describe, expect, it } from "vitest";
import { catalogPage, PER_PAGE } from "./catalog-page";
import { buildIndex, type CatalogRow } from "./catalog-search";

const rows = Array.from({ length: 60 }, (_, i) => ({
  id: `BR-${String(i).padStart(4, "0")}`, title_es: i < 30 ? `Logo ${i}` : `Guion ${i}`, title_en: `Item ${i}`,
  category: i % 2 ? "branding" : "video", subcategory: "x", ai_model: "claude", difficulty: "beginner",
  tier: i % 3 ? "pro" : "free", tags: ["privada"], is_featured: false, created_at: `2026-12-01T00:00:${String(i).padStart(2, "0")}Z`,
})) as unknown as CatalogRow[];
const index = buildIndex(rows);

describe("catalogPage", () => {
  it("combina filtros y pagina", () => {
    const page = catalogPage(index, { category: "branding", tier: "free" }, "es");
    expect([page.total, page.totalPages, page.prompts[0].id]).toEqual([10, 1, "BR-0057"]);
    expect(catalogPage(index, { page: "3" }, "es").prompts).toHaveLength(60 - 2 * PER_PAGE);
  });
  it("busca dentro de los filtros", () => {
    expect(catalogPage(index, { q: " logo ", tier: "free" }, "es")).toMatchObject({ q: "logo", total: 10 });
  });
  it("un valor inventado no da resultados y una pagina de mas sale vacia", () => {
    expect(catalogPage(index, { category: "inventada" }, "es").total).toBe(0);
    expect(catalogPage(index, { page: "999" }, "es")).toMatchObject({ total: 60, prompts: [] });
  });
  it("entrega solo lo que pinta la tarjeta", () => {
    expect(Object.keys(catalogPage(index, {}, "es").prompts[0])).not.toContain("tags");
  });
});
