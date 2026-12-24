import { describe, expect, it, vi } from "vitest";
import { allSitemapPrompts, SITEMAP_BLOCK } from "./sitemap-prompts";

const rows = Array.from({ length: 3341 }, (_, i) => ({ id: `P-${i}`, updated_at: null }));

describe("allSitemapPrompts", () => {
  it("junta los 3,341 aunque la base entregue 1,000 por respuesta", async () => {
    const page = vi.fn(async (from: number, to: number) => ({ data: rows.slice(from, Math.min(to + 1, from + SITEMAP_BLOCK)), error: null }));
    const all = await allSitemapPrompts(page);
    expect(new Set(all.map((r) => r.id)).size).toBe(3341);
    expect(page).toHaveBeenCalledTimes(4);
  });
  it("lanza si un bloque falla", async () => {
    await expect(allSitemapPrompts(async (from) => (from ? { data: null, error: { message: "x" } } : { data: rows.slice(0, 1000), error: null }))).rejects.toThrow("x");
  });
});
