import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/* H-46: el callback con un code valido redirige a `next` solo si es una ruta del
 * mismo origin. Supabase y la captacion se mockean: aqui solo importa el Location. */

const session = vi.hoisted(() => ({ user: null as null | { id: string; user_metadata: Record<string, unknown> } }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: async (code: string) => ({
        error: code === "valido" ? null : { message: "invalid flow state" },
      }),
      getUser: async () => ({ data: { user: session.user } }),
    },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/mailer", () => ({ sendWelcome: vi.fn() }));
vi.mock("@/lib/prompt-limit", () => ({ adoptOpens: vi.fn() }));
vi.mock("@/lib/analytics-server", () => ({ captureServer: vi.fn() }));
vi.mock("@/lib/resend-audience", () => ({ splitName: vi.fn() }));
vi.mock("@/lib/marketing-list", () => ({ addToMarketingList: vi.fn() }));

const SITE = "https://creative.artostudio.ai";

async function locationFor(query: string, cookie?: string): Promise<string> {
  const { GET } = await import("./route");
  const headers = cookie ? { cookie } : undefined;
  const res = await GET(new NextRequest(`http://127.0.0.1:3000/auth/callback?${query}`, { headers }));
  return res.headers.get("location") ?? "";
}

describe("GET /auth/callback", () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL;
  beforeAll(() => {
    process.env.NEXT_PUBLIC_SITE_URL = SITE;
  });
  afterAll(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = original;
  });

  it("con code valido respeta una ruta interna", async () => {
    expect(await locationFor("code=valido&next=%2Fes%2Faccount%3Fx%3D1")).toBe(`${SITE}/es/account?x=1`);
  });

  it.each(["/es/pricing", "/en/account", "/api/skill-downloads/brand-voice", "/es/prompts/BR-0001?x=1#a"])(
    "un next valido (%j) gana al destino por defecto /inicio (D28)",
    async (next) => {
      expect(await locationFor(`code=valido&next=${encodeURIComponent(next)}`)).toBe(`${SITE}${next}`);
    },
  );

  it.each([".evil.com", "@evil.com", "//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)"])(
    "con code valido y next=%j se queda en el origin y cae en /inicio (D28)",
    async (next) => {
      const location = await locationFor(`code=valido&next=${encodeURIComponent(next)}`);
      expect(location).toBe(`${SITE}/inicio`);
      expect(new URL(location).origin).toBe(SITE);
    },
  );

  it("con code invalido manda a login sin tocar next", async () => {
    const location = await locationFor("code=invalido&next=%40evil.com");
    expect(new URL(location).origin).toBe(SITE);
    expect(new URL(location).pathname).toBe("/login");
  });

  it("con code invalido vuelve al login en el idioma de la persona", async () => {
    const location = await locationFor("code=invalido", "NEXT_LOCALE=es");
    expect(new URL(location).pathname).toBe("/es/login");
    expect(new URL(location).searchParams.get("error")).toBe("invalid flow state");
  });

  it("sin code y con idioma elegido manda a /es/login con missing_code", async () => {
    const location = await locationFor("", "NEXT_LOCALE=es");
    expect(location).toBe(`${SITE}/es/login?error=missing_code`);
  });

  it("next externo con idioma conocido cae en /<idioma>/inicio y no afuera (D28)", async () => {
    const location = await locationFor(`code=valido&next=${encodeURIComponent("//evil.com/es")}`, "NEXT_LOCALE=es");
    expect(location).toBe(`${SITE}/es/inicio`);
  });

  it("un NEXT_LOCALE que no existe no se cuela en la ruta del login", async () => {
    const location = await locationFor("code=invalido", "NEXT_LOCALE=xx");
    expect(new URL(location).pathname).toBe("/login");
  });

  describe("sin next va a /inicio en el idioma de la persona (H-62, D28)", () => {
    afterAll(() => {
      session.user = null;
    });

    it("usa el idioma del registro", async () => {
      session.user = { id: "u1", user_metadata: { signup_locale: "es" } };
      expect(await locationFor("code=valido")).toBe(`${SITE}/es/inicio`);
    });

    it("sin idioma de registro usa NEXT_LOCALE", async () => {
      session.user = { id: "u1", user_metadata: {} };
      expect(await locationFor("code=valido", "NEXT_LOCALE=es")).toBe(`${SITE}/es/inicio`);
    });

    it("un idioma que no existe no se cuela en la ruta", async () => {
      session.user = { id: "u1", user_metadata: { signup_locale: "xx" } };
      expect(await locationFor("code=valido", "NEXT_LOCALE=../evil")).toBe(`${SITE}/inicio`);
    });

    it("el idioma elegido en el sitio gana al del registro", async () => {
      session.user = { id: "u1", user_metadata: { signup_locale: "es" } };
      expect(await locationFor("code=valido", "NEXT_LOCALE=en")).toBe(`${SITE}/en/inicio`);
    });

    it("Google: el idioma viaja en la cookie asai_signup", async () => {
      session.user = { id: "u1", user_metadata: {} };
      const signup = encodeURIComponent(JSON.stringify({ locale: "es" }));
      expect(await locationFor("code=valido", `asai_signup=${signup}`)).toBe(`${SITE}/es/inicio`);
    });

    it("un next pedido gana al idioma", async () => {
      session.user = { id: "u1", user_metadata: { signup_locale: "es" } };
      expect(await locationFor("code=valido&next=%2Fen%2Fprompts")).toBe(`${SITE}/en/prompts`);
    });
  });
});
