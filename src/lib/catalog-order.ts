import type { AiGroup, Category, Difficulty, Tier } from "@/types/prompt";
import { modelsForGroup, normalize, type CatalogRow } from "./catalog-search";

/* Orden y filtros de /prompts (24 dic 2026, pedido de Alicia). Logica pura, sin base ni red.
 *
 *  - Pagina 1 sin filtros: 24 prompts escogidos de agencia, marca, video y copy.
 *  - Despues, lo mas nuevo primero. Los prompts de giros de barrio (taqueria, fiestas, cocina
 *    economica, consultorio) van al final y tienen su filtro «Negocios locales».
 *  - Entregable (brief, naming, pitch, guion...) y herramienta (Claude, ChatGPT...) son listas
 *    cerradas en los dos idiomas. Salen del titulo, la subcategoria y las etiquetas: no hay
 *    columna nueva en la base. */

/** Los 24 de la primera pagina, en orden. Se intercalan los cuatro temas; 8 son gratis. */
export const PINNED_IDS = [
  "CW-0255", "VD-0251", "BR-0103",
  "CP-0251", "BR-0263", "VD-0252",
  "CW-0217", "BR-0269", "VD-0272",
  "CP-0264", "BR-0264", "CW-0253",
  "VD-0269", "CP-0252", "BR-0268",
  "CW-0256", "VD-0253", "BR-0229",
  "CP-0253", "CW-0234", "VD-0264",
  "BR-0255", "CP-0266", "CW-0245",
] as const;

export const LOCAL_TAG = "negocio local";
export const SECTOR_LOCAL = "negocios-locales";
export const LOCAL_LABEL = { es: "Negocios locales", en: "Local businesses" } as const;

/* Sobre el titulo en espanol, ya sin acentos ni signos (normalize). */
const LOCAL_RE = new RegExp(
  [
    "taqueria", "tus tacos", "trompo", "tamales", "rosca de reyes", "cocina economica", "comida por encargo",
    "panaderia", "cafeteria", "tu cafe", "lavanderia", "estudio de unas", "fotos de unas", "disenos de unas",
    "consultorio", "tus pacientes", "de pacientes citas", "al paciente", "fiesta infantil", "montaje de una fiesta",
    "renta de mobiliario", "tu oficio", "bazar", "tu local", "local chico", "tu barrio", "(?:negocio|taqueria|lavanderia) de barrio", "tu colonia",
  ].map((p) => `\\b${p}\\b`).join("|"),
);

export function isLocalBusiness(row: Pick<CatalogRow, "title_es" | "tags">): boolean {
  return (row.tags ?? []).some((t) => normalize(t) === LOCAL_TAG) || LOCAL_RE.test(normalize(row.title_es ?? ""));
}

export const DELIVERABLES = ["brief", "naming", "pitch", "guion", "carrusel", "identidad", "cotizacion"] as const;
export type Deliverable = (typeof DELIVERABLES)[number];
export const DELIVERABLE_LABEL: Record<Deliverable, { es: string; en: string }> = {
  brief: { es: "Brief", en: "Brief" },
  naming: { es: "Naming", en: "Naming" },
  pitch: { es: "Pitch y propuesta", en: "Pitch and proposal" },
  guion: { es: "Guion", en: "Script" },
  carrusel: { es: "Carrusel", en: "Carousel" },
  identidad: { es: "Identidad", en: "Identity" },
  cotizacion: { es: "Cotización", en: "Quote" },
};

const DELIVERABLE_RE: Record<Deliverable, RegExp> = {
  brief: /\bbriefs?\b/,
  naming: /\bnaming\b|\bnombres? (?:de marca|para (?:un|una|tu)|e identidad|y (?:estilo|descripcion|presentacion))\b/,
  pitch: /\bpitch\b|\bpropuestas? (?:comercial|para un cliente|de renovacion|creativa|de proyecto)\b|\bproposals?\b/,
  guion: /\bgui(?:on|ones)\b|\bscripts?\b|\bscriptwriting\b/,
  carrusel: /\bcarr?uselo?e?s?\b|\bcarousels?\b/,
  identidad: /\bidentidad\b|\bidentity\b|\bmanual de marca\b|\bguia de marca\b|\bbrand guidelines\b|\blogo(?:tipo)?s?\b/,
  cotizacion: /\bcotiza(?:cion|ciones|r|dor)?\b|\bpresupuesto por whatsapp\b|\bquotes?\b|\bquotation\b|\btarifas?\b/,
};

export function deliverablesOf(row: Pick<CatalogRow, "title_es" | "title_en" | "subcategory" | "tags">): Deliverable[] {
  const text = normalize([row.title_es, row.title_en, row.subcategory, ...(row.tags ?? [])].filter(Boolean).join(" . "));
  return DELIVERABLES.filter((d) => DELIVERABLE_RE[d].test(text));
}

export const TOOLS = ["claude", "chatgpt", "midjourney", "video", "elevenlabs", "suno"] as const;
export type ToolFilter = (typeof TOOLS)[number];
export const TOOL_LABEL: Record<ToolFilter, string> = {
  claude: "Claude", chatgpt: "ChatGPT", midjourney: "Midjourney", video: "Kling / Veo", elevenlabs: "ElevenLabs", suno: "Suno",
};
const TOOL_MODELS: Record<ToolFilter, readonly string[]> = {
  claude: ["claude", "claude_opus", "claude_sonnet"],
  chatgpt: ["gpt", "gpt_5", "gpt_image"],
  midjourney: ["midjourney"],
  video: ["kling", "veo"],
  elevenlabs: ["elevenlabs", "elevenlabs_music"],
  suno: ["suno"],
};

export interface ListFilters {
  category?: Category;
  difficulty?: Difficulty;
  tier?: Tier;
  aiGroup?: AiGroup;
  tool?: ToolFilter;
  deliverable?: Deliverable;
  local?: boolean;
}

/** Valor de la URL que esta en la lista cerrada, o undefined. */
export function oneOf<T extends string>(list: readonly T[], value: string | undefined): T | undefined {
  return list.find((v) => v === value);
}

export function matchesFilters(row: CatalogRow, f: ListFilters): boolean {
  if (f.category && row.category !== f.category) return false;
  if (f.difficulty && row.difficulty !== f.difficulty) return false;
  if (f.tier && row.tier !== f.tier) return false;
  if (f.aiGroup && !modelsForGroup(f.aiGroup).has(row.ai_model)) return false;
  if (f.tool && !TOOL_MODELS[f.tool].includes(row.ai_model)) return false;
  if (f.deliverable && !deliverablesOf(row).includes(f.deliverable)) return false;
  if (f.local && !isLocalBusiness(row)) return false;
  return true;
}

const newestFirst = (a: CatalogRow, b: CatalogRow) =>
  (b.created_at ?? "").localeCompare(a.created_at ?? "") || b.id.localeCompare(a.id);

/** Lista sin busqueda: escogidos (solo sin filtros), lo mas nuevo y al final los negocios locales. */
export function orderCatalog(rows: readonly CatalogRow[], filters: ListFilters): CatalogRow[] {
  const found = rows.filter((r) => matchesFilters(r, filters)).sort(newestFirst);
  if (filters.local) return found;
  const pinned: CatalogRow[] = [];
  if (!Object.values(filters).some(Boolean)) {
    const byId = new Map(found.map((r) => [r.id, r]));
    for (const id of PINNED_IDS) {
      const row = byId.get(id);
      if (row) pinned.push(row);
    }
  }
  const taken = new Set(pinned.map((r) => r.id));
  const rest = found.filter((r) => !taken.has(r.id));
  return [...pinned, ...rest.filter((r) => !isLocalBusiness(r)), ...rest.filter(isLocalBusiness)];
}

/** Filtros con al menos un prompt: uno vacio no se pinta (hoy no hay prompts de Kling ni Veo). */
export function availableFacets(rows: readonly CatalogRow[]): { tools: ToolFilter[]; deliverables: Deliverable[]; local: boolean } {
  return {
    tools: TOOLS.filter((tool) => rows.some((r) => matchesFilters(r, { tool }))),
    deliverables: DELIVERABLES.filter((deliverable) => rows.some((r) => matchesFilters(r, { deliverable }))),
    local: rows.some(isLocalBusiness),
  };
}
