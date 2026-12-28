/* Lo del contador de 3 al dia que tambien necesita el navegador. Sin dependencias de servidor:
 * la cuenta que manda vive en src/lib/prompt-limit.ts. */

export const FREE_DAILY_OPENS = 3;

/** Dia natural UTC en formato YYYY-MM-DD. */
export function utcDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Copia en el navegador de cuantos prompts abrio hoy un visitante sin cuenta. Solo para pintar
 * «Te quedan N de 3» en el catalogo sin preguntarle al servidor; borrarla no regala aperturas. */
export const QUOTA_STORAGE_KEY = "asai_quota";

export function serializeQuota(used: number, day: string = utcDay()): string {
  return JSON.stringify({ day, used });
}

/** Aperturas de hoy segun la copia, o 0 si no hay, es de otro dia o viene rota. */
export function parseQuota(raw: string | null, day: string = utcDay()): number {
  if (!raw) return 0;
  try {
    const value = JSON.parse(raw) as { day?: unknown; used?: unknown } | null;
    if (value?.day !== day || typeof value.used !== "number" || !Number.isFinite(value.used)) return 0;
    return Math.min(FREE_DAILY_OPENS, Math.max(0, Math.floor(value.used)));
  } catch {
    return 0;
  }
}
