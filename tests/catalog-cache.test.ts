import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { internalCatalogPath, isCatalogListing, isInternalCatalogPath, pageNumber, parseView } from "@/lib/catalog-views";
import { parseQuota, serializeQuota } from "@/lib/daily-limit";
import { transactionModeUrl } from "@/lib/db-url";

const createServerClient = vi.hoisted(() => vi.fn(() => ({ auth: { getUser: async () => ({ data: { user: null } }) } })));
vi.mock("@supabase/ssr", () => ({ createServerClient }));
const { proxy, config } = await import("@/proxy");

const path = (query: string) => internalCatalogPath(new URLSearchParams(query));

describe("que consulta sale de la cache", () => {
  it("el listado, un filtro y su paginacion", () => {
    expect(path("")).toBe("/prompts/vista/todo/todo/1");
    expect(path("page=3")).toBe("/prompts/vista/todo/todo/3");
    expect(path("category=branding")).toBe("/prompts/vista/category/branding/1");
    expect(path("tier=pro&page=2")).toBe("/prompts/vista/tier/pro/2");
    expect(path("sector=negocios-locales")).toBe("/prompts/vista/sector/negocios-locales/1");
  });
  it("ignora UTM, vacios y paginas raras", () => {
    expect(path("utm_source=ig&fbclid=x&category=&page=abc")).toBe("/prompts/vista/todo/todo/1");
    expect(path("page=-4")).toBe("/prompts/vista/todo/todo/1");
  });
  it("busqueda, combinaciones, valores inventados y paginas enormes van a la pagina unica de busqueda", () => {
    for (const query of ["q=logo", "category=branding&tier=free", "category=inventada", "category=constructor", "page=201"]) {
      expect(path(query)).toBe("/prompts/buscar");
    }
  });
  it("toda ruta en cache se puede leer de vuelta, y ninguna otra", () => {
    for (const query of ["", "page=7", "category=video&page=2", "tool=claude"]) {
      const [, , , filtro, valor, pagina] = path(query).split("/");
      expect(parseView(filtro, valor, pagina)).not.toBeNull();
    }
    expect(parseView("category", "video", "2")).toEqual({ category: "video", page: "2" });
    expect(parseView("category", "inventada", "1")).toBeNull();
    expect(parseView("constructor", "x", "1")).toBeNull();
    expect(parseView("todo", "todo", "01")).toBeNull();
    expect(parseView("todo", "todo", "201")).toBeNull();
  });
  it("reconoce el listado y no las fichas", () => {
    expect(isCatalogListing("/es/prompts")).toBe(true);
    expect(isCatalogListing("/es/prompts/BR-0103")).toBe(false);
    expect(isInternalCatalogPath("/en/prompts/vista/todo/todo/1")).toBe(true);
    expect(isInternalCatalogPath("/en/prompts/buscar")).toBe(true);
    expect(isInternalCatalogPath("/en/prompts/BR-0103")).toBe(false);
    expect(pageNumber("2")).toBe(2);
  });
});

describe("proxy del catalogo", () => {
  beforeEach(() => createServerClient.mockClear());
  const call = (url: string, cookie?: string) =>
    proxy(new NextRequest(`https://creative.artostudio.ai${url}`, { headers: cookie ? { cookie } : {} }));

  it("sin sesion reescribe a la cache y no crea el cliente de Supabase", async () => {
    const res = await call("/es/prompts?category=branding&utm_source=ig");
    expect(new URL(res.headers.get("x-middleware-rewrite")!).pathname).toBe("/es/prompts/vista/category/branding/1");
    expect(createServerClient).not.toHaveBeenCalled();
  });
  it("el listado y la busqueda no ponen asai_vid; la ficha si", async () => {
    for (const url of ["/es/prompts", "/en/prompts?category=branding&tier=free", "/en/prompts?q=logo"]) {
      expect((await call(url)).headers.get("set-cookie")).toBeNull();
    }
    expect((await call("/es/prompts/BR-0103")).headers.get("set-cookie")).toContain("asai_vid=");
  });
  it("el indice de la busqueda no pasa por el proxy", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    expect(matcher.test("/api/catalogo/v1")).toBe(false);
    expect(matcher.test("/api/search")).toBe(true);
    expect(matcher.test("/es/prompts")).toBe(true);
  });
  it("con sesion la refresca y sirve la misma pagina en cache", async () => {
    const res = await call("/en/prompts", "sb-ref-auth-token.0=base64-abc");
    expect(new URL(res.headers.get("x-middleware-rewrite")!).pathname).toBe("/en/prompts/vista/todo/todo/1");
    expect(createServerClient).toHaveBeenCalledOnce();
  });
  it("la busqueda conserva la consulta", async () => {
    const res = await call("/es/prompts?q=logo&tier=free");
    const url = new URL(res.headers.get("x-middleware-rewrite")!);
    expect(url.pathname + url.search).toBe("/es/prompts/buscar?q=logo&tier=free");
  });
  it("las rutas internas no se abren directo", async () => {
    const res = await call("/es/prompts/vista/category/video/1");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://creative.artostudio.ai/es/prompts");
  });
  it("las fichas siguen igual: sesion y sin reescritura", async () => {
    const res = await call("/es/prompts/BR-0103");
    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    expect(createServerClient).toHaveBeenCalledOnce();
  });
});

/* Candado: si alguien mete sesion, cookies o el contador en el listado o en los layouts de los que
 * cuelga, la pagina deja de salir de la cache (o guarda la de una persona). */
describe("el listado no lee nada de la peticion", () => {
  const root = join(process.cwd(), "src/app");
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? walk(full) : /\.tsx?$/.test(name) ? [full] : [];
    });
  const files = [
    join(root, "layout.tsx"), join(root, "not-found.tsx"), join(root, "[locale]/layout.tsx"),
    join(process.cwd(), "src/components/DocumentShell.tsx"), ...walk(join(root, "[locale]/(catalogo)")),
  ];
  it.each(files)("%s", (file) => {
    const code = readFileSync(file, "utf8");
    expect(code).not.toMatch(/from "next\/headers"|supabase\/server"|lib\/prompt-limit"|SessionPostHog/);
  });
  it("la busqueda es una pagina fija: no lee la consulta en el servidor", () => {
    const code = readFileSync(join(root, "[locale]/(catalogo)/prompts/buscar/page.tsx"), "utf8");
    expect(code).toContain('dynamic = "force-static"');
    expect(code).not.toMatch(/searchParams:|await searchParams|catalog-search-server/);
  });
  it("no hay not-found en [locale]: leeria cabeceras junto con cada pagina", () => {
    expect(readdirSync(join(root, "[locale]"))).not.toContain("not-found.tsx");
  });
});

describe("contador guardado en el navegador", () => {
  it("vale solo el dia UTC en que se guardo", () => {
    expect(parseQuota(serializeQuota(2, "2026-12-28"), "2026-12-28")).toBe(2);
    expect(parseQuota(serializeQuota(2, "2026-12-27"), "2026-12-28")).toBe(0);
  });
  it("aguanta basura", () => {
    for (const raw of [null, "", "{", "null", "3", '{"day":"2026-12-28","used":"2"}']) expect(parseQuota(raw, "2026-12-28")).toBe(0);
    expect(parseQuota('{"day":"2026-12-28","used":99}', "2026-12-28")).toBe(3);
  });
});

describe("transactionModeUrl", () => {
  it("pasa el pooler a 6543", () => {
    expect(transactionModeUrl("postgresql://postgres.ref:cl%40ve@aws-0-us-east-1.pooler.supabase.com:5432/postgres")).toBe(
      "postgresql://postgres.ref:cl%40ve@aws-0-us-east-1.pooler.supabase.com:6543/postgres",
    );
    expect(transactionModeUrl("postgres://u:p@aws-1-eu-west-1.pooler.supabase.com/postgres?a=1")).toBe(
      "postgres://u:p@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?a=1",
    );
  });
  it("no toca una conexion directa, una local ni una que ya va en 6543", () => {
    for (const url of [
      "postgres://postgres:p@db.ref.supabase.co:5432/postgres",
      "postgres://x:x@localhost/x",
      "postgres://u:p@aws-0-us-east-1.pooler.supabase.com:6543/postgres",
    ]) expect(transactionModeUrl(url)).toBe(url);
  });
});
