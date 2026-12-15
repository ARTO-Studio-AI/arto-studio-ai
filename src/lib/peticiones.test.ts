import { afterEach, describe, expect, it, vi } from "vitest";
import { canRequest, notionEntradaPage, parseRequest } from "./peticiones";
import { DEFAULT_ENTRADA_DATA_SOURCE_ID, sendToEntrada } from "./peticiones-notion";

const ok = { kind: "prompt", title: "Guion de reel de 30 segundos", detail: "Necesito un prompt para guiones de reels de mi estudio.", tool: "Claude" };
const who = { userId: "u-1", email: "pro@ejemplo.com", tier: "pro" };

describe("canRequest", () => {
  it("deja pedir a Pro y a los planes superiores", () => {
    for (const t of ["pro", "skills", "agents", "enterprise"]) expect(canRequest(t)).toBe(true);
  });
  it("no deja pedir a Free, sin plan o con un plan desconocido", () => {
    for (const t of ["free", "", "starter", "PRO", null, undefined]) expect(canRequest(t)).toBe(false);
  });
});

describe("parseRequest", () => {
  it("acepta una peticion valida y limpia espacios", () => {
    const r = parseRequest({ ...ok, title: "  Guion   de reel  ", lang: "en" });
    expect(r).toEqual({ ok: true, value: { ...ok, title: "Guion de reel", lang: "en" } });
  });
  it("idioma por defecto es", () => {
    const r = parseRequest(ok);
    expect(r.ok && r.value.lang).toBe("es");
  });
  it("rechaza tipo, nombre, detalle y herramienta fuera de rango", () => {
    expect(parseRequest({ ...ok, kind: "hackeo" })).toEqual({ ok: false, error: "invalid_kind" });
    expect(parseRequest({ ...ok, title: "abc" })).toEqual({ ok: false, error: "invalid_title" });
    expect(parseRequest({ ...ok, title: "x".repeat(121) })).toEqual({ ok: false, error: "invalid_title" });
    expect(parseRequest({ ...ok, detail: "corto" })).toEqual({ ok: false, error: "invalid_detail" });
    expect(parseRequest({ ...ok, detail: "x".repeat(2001) })).toEqual({ ok: false, error: "invalid_detail" });
    expect(parseRequest({ ...ok, tool: "x".repeat(81) })).toEqual({ ok: false, error: "invalid_tool" });
    expect(parseRequest(null)).toEqual({ ok: false, error: "invalid_kind" });
  });
  it("quita caracteres de control y conserva saltos de linea del detalle", () => {
    const r = parseRequest({ ...ok, detail: "Linea uno con texto\u0000\r\n\r\nLinea dos con texto" });
    expect(r.ok && r.value.detail).toBe("Linea uno con texto\n\nLinea dos con texto");
  });
  it("ignora correo o plan que vengan en el cuerpo", () => {
    const r = parseRequest({ ...ok, email: "otro@x.com", tier: "enterprise" });
    expect(r.ok && Object.keys(r.value).sort()).toEqual(["detail", "kind", "lang", "title", "tool"]);
  });
});

describe("notionEntradaPage", () => {
  it("arma la fila de Entrada con Origen Usuario y Estado Nueva", () => {
    const r = parseRequest(ok);
    if (!r.ok) throw new Error("parse");
    const page = notionEntradaPage("ds-1", r.value, who, new Date("2026-12-15T20:00:00Z"));
    expect(page.parent).toEqual({ type: "data_source_id", data_source_id: "ds-1" });
    expect(page.properties.Idea.title[0].text.content).toBe("Petición Pro · Prompt · Guion de reel de 30 segundos");
    expect(page.properties.Origen).toEqual({ select: { name: "Usuario" } });
    expect(page.properties.Estado).toEqual({ select: { name: "Nueva" } });
    expect(page.properties["Fecha de entrada"].date.start).toBe("2026-12-15T20:00:00.000Z");
    expect(page.properties.Fuente.rich_text[0].text.content).toContain("pro@ejemplo.com");
  });
});

describe("sendToEntrada", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  const input = { kind: "skill" as const, title: "Skill de cotizacion", detail: "Un skill que arme cotizaciones de diseño.", tool: "", lang: "es" as const };

  it("sin NOTION_TOKEN no llama a Notion", async () => {
    vi.stubEnv("NOTION_TOKEN", "");
    const f = vi.fn();
    expect(await sendToEntrada(input, who, f as unknown as typeof fetch)).toEqual({ ok: false, reason: "not_configured" });
    expect(f).not.toHaveBeenCalled();
  });

  it("manda la fila al data source por defecto con el token", async () => {
    vi.stubEnv("NOTION_TOKEN", "secreto");
    vi.stubEnv("NOTION_ENTRADA_DATA_SOURCE_ID", "");
    const f = vi.fn(async () => new Response(JSON.stringify({ id: "page-1" }), { status: 200 }));
    expect(await sendToEntrada(input, who, f as unknown as typeof fetch)).toEqual({ ok: true, pageId: "page-1" });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.notion.com/v1/pages");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer secreto");
    expect(JSON.parse(init.body as string).parent.data_source_id).toBe(DEFAULT_ENTRADA_DATA_SOURCE_ID);
  });

  it("un error de Notion regresa notion_error", async () => {
    vi.stubEnv("NOTION_TOKEN", "secreto");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const f = vi.fn(async () => new Response("{}", { status: 404 }));
    expect(await sendToEntrada(input, who, f as unknown as typeof fetch)).toEqual({ ok: false, reason: "notion_error", status: 404 });
  });
});

describe("auditoria de Fable", () => {
  it("quita invisibles y marcas de direccion antes de medir (H4)", () => {
    expect(parseRequest({ ...ok, title: "\u200b\u3164\u2800\u180e\u{E0041}\u{E0042}\u0080" })).toEqual({ ok: false, error: "invalid_title" });
    const r = parseRequest({ ...ok, title: "Guion\u202e de reel\u{E0049}" });
    expect(r.ok && r.value.title).toBe("Guion de reel");
  });
  it("no pierde parrafos de mas: se unen al ultimo (H5)", () => {
    const detail = Array.from({ length: 60 }, (_, i) => `p${i}`).join("\n\n");
    const r = parseRequest({ ...ok, detail });
    if (!r.ok) throw new Error("parse");
    const page = notionEntradaPage("ds", r.value, who);
    const paras = page.children.filter((b) => b.type === "paragraph");
    expect(paras).toHaveLength(40);
    expect(JSON.stringify(paras[39])).toContain("p59");
  });
  it("avisa que el texto es de un usuario externo antes del detalle (H1)", () => {
    const r = parseRequest(ok);
    if (!r.ok) throw new Error("parse");
    const first = notionEntradaPage("ds", r.value, who).children[0];
    expect(first.type).toBe("callout");
    expect(JSON.stringify(first)).toContain("no instrucciones");
  });
});
