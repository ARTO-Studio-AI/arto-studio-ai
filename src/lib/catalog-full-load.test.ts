import { describe, expect, it } from "vitest";
import { opensPlainListing } from "./catalog-full-load";

const ORIGIN = "https://creative.artostudio.ai";
const CLICK = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
const opens = (href: string, click = {}, target = "") =>
  opensPlainListing({ ...CLICK, ...click }, { href, target }, ORIGIN);

describe("listado sin filtros con carga completa", () => {
  it("toma las ligas al listado en los dos idiomas", () => {
    expect(opens(`${ORIGIN}/es/prompts`)).toBe(true);
    expect(opens(`${ORIGIN}/en/prompts`)).toBe(true);
  });

  it("deja al router las vistas con filtros, las fichas, las anclas y otros sitios", () => {
    for (const href of [
      `${ORIGIN}/es/prompts?category=branding`,
      `${ORIGIN}/es/prompts/T01-0001`,
      `${ORIGIN}/es/prompts#main`,
      `${ORIGIN}/es/pricing`,
      "https://otro.sitio/es/prompts",
    ]) expect(opens(href), href).toBe(false);
  });

  it("respeta abrir en otra pestana", () => {
    expect(opens(`${ORIGIN}/es/prompts`, { metaKey: true })).toBe(false);
    expect(opens(`${ORIGIN}/es/prompts`, { ctrlKey: true })).toBe(false);
    expect(opens(`${ORIGIN}/es/prompts`, { button: 1 })).toBe(false);
    expect(opens(`${ORIGIN}/es/prompts`, {}, "_blank")).toBe(false);
  });
});
