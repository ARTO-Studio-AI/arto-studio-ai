/* Supavisor (el pooler de Supabase) atiende en el mismo host y con las mismas credenciales el modo
 * sesion (5432) y el modo transaccion (6543). DATABASE_URL la comparten varios modulos, asi que el
 * cambio de modo se hace aqui, por modulo, y no en la variable. */

/** La misma URL en modo transaccion. Una conexion directa (db.<ref>.supabase.co) o local no cambia. */
export function transactionModeUrl(url: string): string {
  return url.replace(/^(postgres(?:ql)?:\/\/(?:[^@/]*@)?[^@/:?]+\.pooler\.supabase\.com)(?::5432)?(?=[/?]|$)/i, "$1:6543");
}
