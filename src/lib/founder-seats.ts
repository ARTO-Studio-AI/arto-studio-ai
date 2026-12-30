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

/** True cuando ya se venden los precios nuevos (lugares llenos y variables puestas). */
export function standardActive(founder: FounderSeats, env: Env = process.env): boolean {
  return !founder.open && standardPrices(env) !== null;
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

/** Lugares de fundador para /pricing. Nunca lanza. */
export async function getFounderSeats(): Promise<FounderSeats> {
  try {
    return founderSeats(await cachedCount());
  } catch (error) {
    console.warn("[founder-seats] sin conteo:", error instanceof Error ? error.message : String(error));
    return founderSeats(null);
  }
}
