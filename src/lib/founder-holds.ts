/* Lugares de fundador apartados por un pago en curso (31 dic 2026, hallazgo de Fable en el PR 189).
 *
 * Una sesion de Stripe a $9 dura 24 h si no se le pone limite, asi que muchas personas podian abrir
 * la suya con un solo lugar libre y pagar todas $9. Con los precios nuevos configurados:
 *   - la sesion de fundador vence a los 31 min (Stripe pide al menos 30);
 *   - antes de abrir otra se cuentan las que siguen abiertas, y las pagadas cuyo webhook no ha llegado.
 * Queda una ventana corta (uno o dos segundos) entre contar y crear; no se cierra sin un candado
 * en la base. Quien aparta puede volver a apartar al vencer: no cobra de menos, pero retiene el lugar. */

export const FOUNDER_SESSION_MS = 31 * 60 * 1000;
const LOOKBACK_MS = 24 * 60 * 60 * 1000 + 5 * 60 * 1000;
const MAX_PAGES = 10;

interface SessionRow {
  id: string;
  status?: string | null;
  metadata?: Record<string, string> | null;
}

/** Usuarios con una sesion de Pro a precio de fundador abierta o recien pagada. */
export function founderHolders(sessions: SessionRow[]): Set<string> {
  const out = new Set<string>();
  for (const s of sessions) {
    const m = s.metadata ?? {};
    if (s.status !== "open" && s.status !== "complete") continue;
    if (m.tier !== "pro" || !m.user_id || m.pro_price === "standard") continue;
    out.add(m.user_id);
  }
  return out;
}

/** Lugares ocupados para `self`: quienes ya pagan mas los apartados por otras personas. */
export function seatsTaken(paying: Set<string>, holders: Set<string>, self: string): number {
  let n = paying.size;
  for (const id of holders) if (id !== self && !paying.has(id)) n++;
  return n;
}

/** Lee de Stripe las sesiones de las ultimas 24 h. Lanza si no puede leerlas todas. */
export async function fetchFounderHolders(secretKey: string, now: number): Promise<Set<string>> {
  const rows: SessionRow[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const q = new URLSearchParams({ limit: "100", "created[gte]": String(Math.floor((now - LOOKBACK_MS) / 1000)) });
    if (after) q.set("starting_after", after);
    const resp = await fetch(`https://api.stripe.com/v1/checkout/sessions?${q}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${secretKey}` },
      cache: "no-store",
    });
    const data = (await resp.json()) as { data?: SessionRow[]; has_more?: boolean; error?: { message?: string } };
    if (!resp.ok || !data.data) throw new Error(data.error?.message ?? `lista de sesiones (${resp.status})`);
    rows.push(...data.data);
    if (!data.has_more || data.data.length === 0) return founderHolders(rows);
    after = data.data[data.data.length - 1].id;
  }
  throw new Error("demasiadas sesiones abiertas para contarlas");
}
