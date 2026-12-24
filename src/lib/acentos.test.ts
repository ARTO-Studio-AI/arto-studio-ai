import { describe, expect, it } from "vitest";
import { fixAccents } from "./acentos";

describe("fixAccents", () => {
  it("arregla los casos del pedido y respeta mayusculas", () => {
    expect(fixAccents("Ayudame con la sesion y la Descripcion del DISENO")).toBe("Ayúdame con la sesión y la Descripción del DISEÑO");
  });
  it("no toca variables, URLs, ingles ni palabras ambiguas", () => {
    const s = "[descripcion] {sesion} `diseno` https://x.mx/diseno session action como que publico practica guion";
    expect(fixAccents(s)).toBe(s);
  });
  it("es estable: aplicarla dos veces da lo mismo", () => {
    const once = fixAccents("Guia de fotografia para tu pagina");
    expect(once).toBe("Guía de fotografía para tu página");
    expect(fixAccents(once)).toBe(once);
  });
});
