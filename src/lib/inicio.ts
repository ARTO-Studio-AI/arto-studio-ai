/* Inicio «que hay nuevo esta semana» para quien tiene cuenta (D28, 30 nov 2026).
 *
 * Aqui vive solo la logica pura de /inicio: que prompts cuentan como «de esta semana» y como se
 * completa la fila cuando hay pocos, cual es el tutorial de la semana y que skills y mods salen
 * como recientes. La pagina (src/app/[locale]/(marketing)/inicio/page.tsx) le pasa los datos
 * reales: prompts de la base, tutoriales de tutorials-content.ts y el catalogo efectivo de
 * skills y mods. Nada de esto es una lista escrita a mano. */

export const WEEK_DAYS = 7;
/* Tarjetas de prompts que se muestran: dos filas de tres en escritorio. */
export const WEEK_CARDS = 6;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Fecha ISO del inicio de la ventana de «esta semana» (ahora menos 7 dias). */
export function weekStart(now: Date, days = WEEK_DAYS): string {
  return new Date(now.getTime() - days * DAY_MS).toISOString();
}

export interface WeekSelection<T> {
  /** Lo que se pinta: los de la semana y, si faltan, los mas recientes para completar. */
  items: T[];
  /** Prompts publicados en la ventana, contados en la base (puede ser mayor que items). */
  weekTotal: number;
  /** true si hubo que completar con prompts de antes de la semana: el titulo cambia. */
  filled: boolean;
}

/** Elige los prompts de «esta semana».
 *
 * `recent` llega ordenado del mas nuevo al mas viejo (por created_at) y ya trae de sobra para
 * completar. `weekTotal` es el conteo real de la base en la ventana. Si en la semana hay al
 * menos `min`, se muestran `min` de la semana; si hay menos, se completa con los mas recientes
 * y `filled` avisa para que el titulo no diga «de esta semana» cuando no lo son todos. */
export function selectWeekPrompts<T extends { created_at?: string | null }>(
  recent: readonly T[],
  weekTotal: number,
  now: Date,
  { days = WEEK_DAYS, min = WEEK_CARDS }: { days?: number; min?: number } = {},
): WeekSelection<T> {
  const since = now.getTime() - days * DAY_MS;
  const sorted = [...recent].sort((a, b) => time(b.created_at) - time(a.created_at));
  const inWeek = sorted.filter((p) => time(p.created_at) >= since);
  const total = Math.max(weekTotal, inWeek.length);
  if (inWeek.length >= min) return { items: inWeek.slice(0, min), weekTotal: total, filled: false };
  return { items: sorted.slice(0, min), weekTotal: total, filled: sorted.length > inWeek.length };
}

function time(iso: string | null | undefined): number {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? 0 : t;
}

/** El tutorial con publishedAt mas reciente (AAAA-MM-DD). Empate: el que va despues en el
 * archivo, que es el ultimo agregado. Sin tutoriales, null. */
export function latestTutorial<T extends { publishedAt: string }>(list: readonly T[]): T | null {
  let best: T | null = null;
  for (const t of list) {
    if (!best || t.publishedAt >= best.publishedAt) best = t;
  }
  return best;
}

/** Mods publicados, del lanzamiento mas reciente al mas viejo. */
export function recentMods<T extends { status: string; releaseDate: string }>(mods: readonly T[], limit = 3): T[] {
  return mods
    .filter((m) => m.status === "published")
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (a.m.releaseDate === b.m.releaseDate ? b.i - a.i : a.m.releaseDate < b.m.releaseDate ? 1 : -1))
    .slice(0, limit)
    .map(({ m }) => m);
}

/** Skills publicados, los ultimos agregados primero.
 *
 * Los skills no tienen fecha en el catalogo (src/lib/catalogo/skills.json): se usa el orden del
 * archivo, donde cada skill nuevo se agrega al final, y los subidos desde /admin/skills van
 * despues de los del repo. Por eso «recientes» son los ultimos de la lista. Si un dia el
 * catalogo trae fecha, este es el lugar para ordenar por ella. */
export function recentSkills<T extends { status: string }>(skills: readonly T[], limit = 5): T[] {
  return skills.filter((s) => s.status === "published").slice(-limit).reverse();
}
