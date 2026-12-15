import { notionEntradaPage, type RequestInput, type Requester } from "@/lib/peticiones";

/* Envio de una peticion Pro a 📥 ASAI Entrada (Notion). Solo servidor.
 *
 *  - NOTION_TOKEN: token de una integracion interna del workspace de ARTO con acceso a la base
 *    📥 ASAI Entrada (Conexiones de la base). Es secreto: vive en Vercel, nunca en el repo.
 *  - NOTION_ENTRADA_DATA_SOURCE_ID: id del data source de Entrada. No es secreto; si falta se
 *    usa el de produccion (15 dic 2026).
 *
 * Sin token responde "not_configured" y la ruta contesta 503: la pagina avisa que el buzon no
 * esta abierto, en vez de decir que se guardo algo que no se guardo. */

export const DEFAULT_ENTRADA_DATA_SOURCE_ID = "4bd081f1-afea-41e2-81c5-010ff1e498fa";
const NOTION_VERSION = "2025-09-03";
const TIMEOUT_MS = 8000;

export type SendResult = { ok: true; pageId: string } | { ok: false; reason: "not_configured" | "notion_error"; status?: number };

export function notionConfigured(): boolean {
  return Boolean(process.env.NOTION_TOKEN);
}

export async function sendToEntrada(input: RequestInput, who: Requester, fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  const token = process.env.NOTION_TOKEN;
  if (!token) return { ok: false, reason: "not_configured" };
  const dataSourceId = process.env.NOTION_ENTRADA_DATA_SOURCE_ID || DEFAULT_ENTRADA_DATA_SOURCE_ID;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(notionEntradaPage(dataSourceId, input, who)),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      /* El cuerpo de error de Notion no trae datos del usuario; se loguea corto para depurar. */
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error(JSON.stringify({ event: "peticion_notion_error", status: res.status, detail }));
      return { ok: false, reason: "notion_error", status: res.status };
    }
    const data = (await res.json().catch(() => ({}))) as { id?: unknown };
    return { ok: true, pageId: typeof data.id === "string" ? data.id : "" };
  } catch (err) {
    console.error(JSON.stringify({ event: "peticion_notion_error", error: err instanceof Error ? err.name : "unknown" }));
    return { ok: false, reason: "notion_error" };
  } finally {
    clearTimeout(timer);
  }
}
