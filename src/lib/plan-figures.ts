import type { Locale } from "@/i18n/config";
import { formatCount } from "./signup-bar";

/* Cifras de los planes en los textos (24 dic 2026, pedido de Alicia). /pricing decia 3,001
 * prompts cuando el catalogo ya tenia 3,341: la cifra estaba escrita a mano. Ahora los textos
 * llevan marcas ({total}, {free}, {pro}, {skills}) y se llenan con lo que hay en la base y en
 * el catalogo de skills. Logica pura; la lectura vive en plan-figures-server.ts. */

export interface PlanFigures {
  total: number;
  free: number;
  pro: number;
  /** Skills publicados que se descargan con Pro (no cuenta los gratis con cuenta). */
  skills: number;
}

/** Respaldo si la base no responde: lo publicado el 24 dic 2026. */
export const FALLBACK_PROMPTS = { total: 3341, free: 885 } as const;

/** Reemplaza las marcas en cualquier texto, lista u objeto del diccionario. */
export function fillFigures<T>(value: T, figures: PlanFigures, locale: Locale): T {
  if (typeof value === "string") {
    return value.replace(/\{(total|free|pro|skills)\}/g, (_, key: keyof PlanFigures) => formatCount(figures[key], locale)) as T;
  }
  if (Array.isArray(value)) return value.map((v) => fillFigures(v, figures, locale)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillFigures(v, figures, locale)])) as T;
  }
  return value;
}
