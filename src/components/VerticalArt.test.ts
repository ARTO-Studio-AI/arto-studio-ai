import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import VerticalArt, { VERTICAL_ART } from "@/components/VerticalArt";
import { VERTICALS, type Category } from "@/types/prompt";

describe("VerticalArt", () => {
  const cats = Object.keys(VERTICALS) as Category[];
  it("cada vertical tiene su dibujo y ninguno se repite", () => {
    expect(Object.keys(VERTICAL_ART).sort()).toEqual([...cats].sort());
    const out = cats.map((c) => renderToStaticMarkup(createElement("svg", null, VERTICAL_ART[c])));
    expect(new Set(out).size).toBe(cats.length);
  });
  it("es decorativo y pesa menos de 2 KB por tarjeta", () => {
    for (const c of cats) {
      const html = renderToStaticMarkup(createElement(VerticalArt, { category: c }));
      expect(html).toContain('aria-hidden="true"');
      expect(html.length).toBeLessThan(2048);
    }
  });
});
