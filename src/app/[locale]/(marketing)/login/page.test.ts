import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

/* D28 (30 nov 2026): /login con sesion ya iniciada manda al `next` validado o, sin el,
 * a /<idioma>/inicio. Antes iba a /<idioma>. La validacion de `next` (safeNextPath, H-46)
 * no cambio: un next externo cae en /inicio y nunca afuera. Supabase y redirect se mockean;
 * redirect lanza como el de Next, asi la pagina no llega a renderizar. */

const state = vi.hoisted(() => ({ user: null as null | { id: string } }));

class Redirect extends Error {
  constructor(public to: string) {
    super(`redirect:${to}`);
  }
}

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Redirect(to);
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: state.user } }) } }),
}));
vi.mock("@/lib/signup-stats", () => ({ getSignupStats: async () => null }));
vi.mock("@/components/analytics/TrackOnMount", () => ({ default: () => null }));
vi.mock("./LoginForm", () => ({ default: () => null }));

const SITE = "https://creative.artostudio.ai";
const original = process.env.NEXT_PUBLIC_SITE_URL;
process.env.NEXT_PUBLIC_SITE_URL = SITE;

async function redirectFor(locale: string, next?: string): Promise<string | null> {
  const { default: LoginPage } = await import("./page");
  try {
    await LoginPage({
      params: Promise.resolve({ locale }),
      searchParams: Promise.resolve(next === undefined ? {} : { next }),
    });
    return null;
  } catch (err) {
    if (err instanceof Redirect) return err.to;
    throw err;
  }
}

describe("/login con sesion iniciada (D28)", () => {
  beforeEach(() => {
    state.user = { id: "u1" };
  });
  afterAll(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = original;
  });

  it("sin next lleva a /inicio en el idioma de la pagina", async () => {
    expect(await redirectFor("es")).toBe("/es/inicio");
    expect(await redirectFor("en")).toBe("/en/inicio");
  });

  it.each(["/es/pricing", "/en/account", "/es/prompts/BR-0001?x=1"])("respeta un next valido (%j)", async (next) => {
    expect(await redirectFor("es", next)).toBe(next);
  });

  it.each(["//evil.com", "@evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", ".evil.com"])(
    "un next externo o raro (%j) cae en /es/inicio, nunca afuera",
    async (next) => {
      expect(await redirectFor("es", next)).toBe("/es/inicio");
    },
  );

  it("sin sesion no redirige: muestra el formulario", async () => {
    state.user = null;
    expect(await redirectFor("es", "/es/pricing")).toBeNull();
  });
});
