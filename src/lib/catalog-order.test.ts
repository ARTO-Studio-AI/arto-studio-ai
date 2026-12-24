import { describe, expect, it } from "vitest";
import type { CatalogRow } from "./catalog-search";
import { availableFacets, deliverablesOf, isLocalBusiness, matchesFilters, orderCatalog, PINNED_IDS } from "./catalog-order";

const row = (id: string, title_es: string, extra: Partial<CatalogRow> = {}): CatalogRow => ({
  id, title_es, title_en: "", category: "branding", subcategory: "general", ai_model: "claude", difficulty: "beginner",
  tier: "free", tags: [], is_featured: false, created_at: "2026-01-01", ...extra,
});

describe("orderCatalog", () => {
  const rows = [
    row("FA-0277", "Uniforme para tu taquería", { created_at: "2026-12-20" }),
    row("MK-0275", "Promoción de cumpleaños", { created_at: "2026-12-10" }),
    row("MK-0100", "Plan de campaña", { created_at: "2026-05-01" }),
    ...PINNED_IDS.map((id) => row(id, "Escogido")),
  ];
  it("escogidos, luego lo mas nuevo y al final los negocios locales, sin perder ninguno", () => {
    const ids = orderCatalog(rows, {}).map((r) => r.id);
    expect(ids.slice(0, 24)).toEqual([...PINNED_IDS]);
    expect(ids.slice(24)).toEqual(["MK-0275", "MK-0100", "FA-0277"]);
  });
  it("con un filtro no fuerza los escogidos", () => {
    expect(orderCatalog(rows, { tier: "free" })[0].id).toBe("MK-0275");
    expect(orderCatalog(rows, { local: true }).map((r) => r.id)).toEqual(["FA-0277"]);
  });
  it("son 24 distintos", () => expect(new Set(PINNED_IDS).size).toBe(24));
});

describe("isLocalBusiness", () => {
  it.each([
    "Uniforme para tu taquería que aguante el calor y se vea de lejos", "Acomoda tu taquería en un local de 20 metros cuadrados",
    "Fotos de tus tacos con el celular, de noche y con la luz del puesto", "Lista de canciones por momento para una fiesta infantil",
    "Regreso a clases de enero: lunch para niños desde tu cocina económica", "Agenda semanal de tu consultorio con huecos para urgencias y papeleo",
    "Marca para tu consultorio de una sola persona (dentista, nutrióloga, fisioterapeuta)",
  ])("los siete del pedido: %s", (title) => expect(isLocalBusiness(row("X", title))).toBe(true));
  it("no se lleva oficinas ni hospitales", () => {
    expect(isLocalBusiness(row("X", "Crear una distribución de mobiliario para una oficina"))).toBe(false);
    expect(isLocalBusiness(row("X", "Rediseño de Navegación para Portal de Pacientes Hospitalario"))).toBe(false);
  });
  it("la etiqueta manda", () => expect(isLocalBusiness(row("X", "Otro", { tags: ["Negocio local"] }))).toBe(true));
});

describe("entregable y herramienta", () => {
  it("lee el titulo en los dos idiomas y las etiquetas", () => {
    expect(deliverablesOf(row("X", "Crea un brief de naming para equipos creativos"))).toEqual(["brief", "naming"]);
    expect(deliverablesOf(row("X", "Texto", { title_en: "Instagram Carousel Copy" }))).toEqual(["carrusel"]);
    expect(deliverablesOf(row("X", "Texto", { tags: ["pitch"] }))).toEqual(["pitch"]);
    expect(deliverablesOf(row("X", "Convenciones de nombres para tokens de color"))).toEqual([]);
  });
  it("ChatGPT junta los modelos de OpenAI y una herramienta sin prompts no sale", () => {
    const rows = [row("A", "a"), row("B", "b", { ai_model: "gpt_5" })];
    expect(matchesFilters(rows[1], { tool: "chatgpt" })).toBe(true);
    expect(availableFacets(rows)).toMatchObject({ tools: ["claude", "chatgpt"], local: false });
  });
});
