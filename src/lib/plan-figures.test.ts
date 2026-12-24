import { describe, expect, it } from "vitest";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { fillFigures } from "./plan-figures";

const F = { total: 3341, free: 885, pro: 2456, skills: 23 };

describe("fillFigures", () => {
  it("llena textos, listas y objetos, y deja otras marcas en paz", () => {
    expect(fillFigures({ a: "{total} prompts", b: [["{free}", "{pro}"]], c: 3, d: "≈ ${mxn}" }, F, "es")).toEqual({
      a: "3,341 prompts", b: [["885", "2,456"]], c: 3, d: "≈ ${mxn}",
    });
  });
  it("no deja marcas ni cifras viejas en los textos de planes", () => {
    for (const locale of ["es", "en"] as const) {
      const { pricing, home } = DICTIONARIES[locale];
      const text = JSON.stringify(fillFigures({ pricing, home }, F, locale));
      expect(text).not.toMatch(/\{(total|free|pro|skills)\}/);
      expect(text).not.toMatch(/3,001|2,265|\b736\b/);
      expect(text).toContain("23 ");
    }
  });
});
