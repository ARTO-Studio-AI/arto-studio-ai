import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

/* Precio Fundador de Pro (24 dic 2026, pedido de Alicia con el OK de Victor): los $9 USD de hoy
 * son para los primeros 20 usuarios de pago.
 *
 * Desde el 21 (confirmado por Victor el 30 dic 2026): $19 USD al mes o $149 USD al anio. El cambio
 * duerme hasta que existan las DOS variables STRIPE_PRICE_ID_PRO_19 y STRIPE_PRICE_ID_PRO_149;
 * sin ellas todo cobra STRIPE_PRICE_ID_PRO como antes. Quien ya paga 9 conserva su precio porque
 * Stripe no cambia suscripciones vivas. */

export const FOUNDER_SEATS = 20;

export type FounderSeats = { open: true; left: number | null } | { open: false };

/** Lugares que quedan segun cuantos pagan hoy. Con `paying` en null (sin lectura) no se da numero. */
export function founderSeats(paying: number | null): FounderSeats {
  if (paying === null) return { open: true, left: null };
  const left = FOUNDER_SEATS - Math.max(0, paying);
  return left > 0 ? { open: true, left } : { open: false };
}

export const STANDARD_MONTHLY_USD = 19;
export const STANDARD_ANNUAL_USD = 149;

type Env = Record<string, string | undefined>;

/** Los precios nuevos, solo si estan los dos. */
export function standardPrices(env: Env = process.env): { monthly: string; annual: string } | null {
  const monthly = env.STRIPE_PRICE_ID_PRO_19?.trim();
  const annual = env.STRIPE_PRICE_ID_PRO_149?.trim();
  return monthly && annual ? { monthly, annual } : null;
}

export type ProPrice =
  | { kind: "founder"; priceId: string | undefined }
  | { kind: "standard"; priceId: string; plan: "monthly" | "annual" }
  | { kind: "unknown" };

/** Que precio cobra el checkout. Sin lectura del conteo y con precios nuevos configurados no se
 * adivina: no se cobra. */
export function chooseProPrice(paying: number | null, annual: boolean, env: Env = process.env): ProPrice {
  const founder = { kind: "founder" as const, priceId: env.STRIPE_PRICE_ID_PRO };
  const standard = standardPrices(env);
  if (!standard) return founder;
  if (paying === null) return { kind: "unknown" };
  if (paying < FOUNDER_SEATS) return founder;
  return annual
    ? { kind: "standard", priceId: standard.annual, plan: "annual" }
    : { kind: "standard", priceId: standard.monthly, plan: "monthly" };
}

export const FOUNDER_MONTHLY_USD = 9;

/** Lo que cobra cada precio, en USD, para compararlo con lo que la persona vio. */
export function priceUsd(price: ProPrice): number | null {
  if (price.kind === "founder") return FOUNDER_MONTHLY_USD;
  if (price.kind === "standard") return price.plan === "annual" ? STANDARD_ANNUAL_USD : STANDARD_MONTHLY_USD;
  return null;
}

/** El precio que mostraba el boton (?seen=9). Sin dato o con basura: null. */
export function parseSeen(raw: string | null): number | null {
  return raw && /^\d{1,4}$/.test(raw) ? Number(raw) : null;
}

/** True si lo que se va a cobrar no es lo que la persona vio. Un enlace directo, sin `seen`, pasa a
 * 9 como siempre, pero nunca a los precios nuevos: primero tiene que verlos en /pricing. */
export function priceChanged(price: ProPrice, seen: number | null): boolean {
  if (price.kind === "unknown") return false;
  if (seen === null) return price.kind === "standard";
  return seen !== priceUsd(price);
}

/** Cambia «$9» y «9 USD» por el precio regular en un texto, lista u objeto de textos. Con
 * `standard` en false devuelve lo mismo que recibio. */
export function withProPrice<T>(value: T, standard: boolean): T {
  if (!standard) return value;
  if (typeof value === "string") {
    return value
      .replace(/\$9(?!\d|[.,]\d)/g, () => `$${STANDARD_MONTHLY_USD}`)
      .replace(/(?<![\d$.,])9 USD/g, `${STANDARD_MONTHLY_USD} USD`) as T;
  }
  if (Array.isArray(value)) return value.map((v) => withProPrice(v, standard)) as T;
  // Solo objetos planos: un URL o un Date de los metadatos se queda como esta.
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withProPrice(v, standard)])) as T;
  }
  return value;
}

/** True cuando ya se venden los precios nuevos (lugares llenos y variables puestas). */
export function standardActive(founder: FounderSeats, env: Env = process.env): boolean {
  return !founder.open && standardPrices(env) !== null;
}

/** Ids de las cuentas que ocupan lugar, con el mismo filtro que countPaying. Hasta 1,000: con 20 ya
 * esta lleno. */
export async function listPayingIds(): Promise<Set<string>> {
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id")
    .not("stripe_subscription_id", "is", null)
    .in("subscription_status", ["active", "past_due", "canceled"])
    .limit(1000);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((r) => String(r.id)));
}

/** Cuentas que han tenido suscripcion de Stripe, incluidas las canceladas: un lugar de fundador
 * usado no se reabre. Los Pro regalados desde el admin no traen suscripcion. */
export async function countPaying(): Promise<number> {
  const { count, error } = await createAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .not("stripe_subscription_id", "is", null)
    .in("subscription_status", ["active", "past_due", "canceled"]);
  if (error) throw new Error(error.message);
  if (count === null) throw new Error("conteo de suscripciones vacio");
  return count;
}

const cachedCount = unstable_cache(countPaying, ["founder-seats-v1"], { revalidate: 60 });

/** Lugares de fundador para /pricing. Con `fresh` salta el cache de 60 s. Nunca lanza. */
export async function getFounderSeats({ fresh = false }: { fresh?: boolean } = {}): Promise<FounderSeats> {
  try {
    return founderSeats(await (fresh ? countPaying() : cachedCount()));
  } catch (error) {
    console.warn("[founder-seats] sin conteo:", error instanceof Error ? error.message : String(error));
    return founderSeats(null);
  }
}

/* El catalogo tiene cientos de paginas con cache de una hora: su conteo tambien dura una hora para
 * no regenerarlas mas seguido (consumo de Vercel, PR 183 y 184). */
const hourlyCount = unstable_cache(countPaying, ["founder-seats-catalogo-v1"], { revalidate: 3600 });

/* Las paginas fuera de /pricing guardan el conteo 10 min: varias son estaticas y con 60 s se
 * regenerarian cada minuto. Si alguien ve $9 en ese rato, el checkout le avisa (priceChanged). */
const slowCount = unstable_cache(countPaying, ["founder-seats-textos-v1"], { revalidate: 600 });

/** True si los textos fuera de /pricing deben decir el precio regular. Sin los precios nuevos
 * configurados no consulta nada. Nunca lanza. */
export async function proPriceIsStandard({ hourly = false }: { hourly?: boolean } = {}): Promise<boolean> {
  if (!standardPrices()) return false;
  try {
    return standardActive(founderSeats(await (hourly ? hourlyCount() : slowCount())));
  } catch (error) {
    console.warn("[founder-seats] textos sin conteo:", error instanceof Error ? error.message : String(error));
    return false;
  }
}
