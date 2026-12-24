import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

/* Precio Fundador de Pro (24 dic 2026, pedido de Alicia con el OK de Victor): los $9 USD de hoy
 * son para los primeros 20 usuarios de pago. Aqui solo se cuentan los lugares para /pricing;
 * el checkout no cambia y cobra siempre STRIPE_PRICE_ID_PRO. El paso a $19 es otro cambio. */

export const FOUNDER_SEATS = 20;

export type FounderSeats = { open: true; left: number | null } | { open: false };

/** Lugares que quedan segun cuantos pagan hoy. Con `paying` en null (sin lectura) no se da numero. */
export function founderSeats(paying: number | null): FounderSeats {
  if (paying === null) return { open: true, left: null };
  const left = FOUNDER_SEATS - Math.max(0, paying);
  return left > 0 ? { open: true, left } : { open: false };
}

/** Cuentas con suscripcion de Stripe viva. Los Pro regalados desde el admin no traen suscripcion. */
async function countPaying(): Promise<number> {
  const { count, error } = await createAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .not("stripe_subscription_id", "is", null)
    .in("subscription_status", ["active", "past_due"]);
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
