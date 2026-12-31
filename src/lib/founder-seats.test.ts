import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    throw new Error("sin base");
  },
}));

import { FOUNDER_SEATS, chooseProPrice, founderSeats, getFounderSeats, parseSeen, priceChanged, proPriceIsStandard, standardActive, withProPrice } from "./founder-seats";
import { getDictionary } from "@/i18n/dictionaries";
import { PETICIONES_COPY } from "./peticiones-copy";
import { PAGE_SEO } from "./seo";

describe("lugares de fundador", () => {
  it("descuenta a quien ya paga", () => {
    expect(founderSeats(0)).toEqual({ open: true, left: FOUNDER_SEATS });
    expect(founderSeats(19)).toEqual({ open: true, left: 1 });
  });

  it("se cierra al llenarse", () => {
    expect(founderSeats(20)).toEqual({ open: false });
    expect(founderSeats(35)).toEqual({ open: false });
  });

  it("sin lectura de la base no inventa cuantos quedan", async () => {
    expect(await getFounderSeats()).toEqual({ open: true, left: null });
  });
});

describe("precio desde el lugar 21", () => {
  const env = { STRIPE_PRICE_ID_PRO: "p9", STRIPE_PRICE_ID_PRO_19: "p19", STRIPE_PRICE_ID_PRO_149: "p149" };

  it("sin las dos variables nuevas todo cobra 9", () => {
    expect(chooseProPrice(40, false, { STRIPE_PRICE_ID_PRO: "p9", STRIPE_PRICE_ID_PRO_19: "p19" })).toEqual({ kind: "founder", priceId: "p9" });
    expect(chooseProPrice(null, true, { STRIPE_PRICE_ID_PRO: "p9" })).toEqual({ kind: "founder", priceId: "p9" });
    expect(standardActive({ open: false }, { STRIPE_PRICE_ID_PRO: "p9" })).toBe(false);
  });

  it("el lugar 20 paga 9, tambien si pide anual", () => {
    expect(chooseProPrice(19, false, env)).toEqual({ kind: "founder", priceId: "p9" });
    expect(chooseProPrice(19, true, env)).toEqual({ kind: "founder", priceId: "p9" });
  });

  it("el 21 paga 19 al mes o 149 al anio", () => {
    expect(chooseProPrice(20, false, env)).toEqual({ kind: "standard", priceId: "p19", plan: "monthly" });
    expect(chooseProPrice(20, true, env)).toEqual({ kind: "standard", priceId: "p149", plan: "annual" });
    expect(standardActive({ open: false }, env)).toBe(true);
  });

  it("sin conteo y con precios nuevos no se cobra a ciegas", () => {
    expect(chooseProPrice(null, false, env)).toEqual({ kind: "unknown" });
  });
});

describe("textos con el precio vigente", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("apagado devuelve lo mismo", () => {
    const o = { a: "Pro cuesta $9 USD" };
    expect(withProPrice(o, false)).toBe(o);
  });

  it("cambia el precio y deja lo demas", () => {
    expect(withProPrice(["$9 USD al mes.", "Con Pro (9 USD al mes)", "$9"], true)).toEqual(["$19 USD al mes.", "Con Pro (19 USD al mes)", "$19"]);
    for (const same of ["$19 USD", "19 USD", "$9.50", "$9,000", "$99", "9 skills", "$29 USD", "$149 USD"]) expect(withProPrice(same, true)).toBe(same);
    const url = new URL("https://x.mx");
    expect(withProPrice({ url }, true).url).toBe(url);
  });

  it("no queda ningun 9 USD en los textos publicos", () => {
    for (const l of ["es", "en"] as const) {
      const d = getDictionary(l);
      const all = JSON.stringify(withProPrice([d.home, d.learn, d.edit_bundle, PETICIONES_COPY[l], PAGE_SEO.pricing.copy[l]], true));
      expect(all).not.toMatch(/(?<!\d)9 USD|\$9(?!\d)/);
      expect(all).toContain("19 USD");
    }
  });

  it("toda pagina que pinta el precio de Pro lo pasa por el precio vigente", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const bad = files.filter((f) => {
      const src = readFileSync(join("src", f), "utf8");
      return /usd: 9\b/.test(src) || (/tier_pro_price/.test(src) && !src.includes("withProPrice("));
    });
    expect(bad).toEqual([]);
  });

  it("sin precios nuevos no consulta; con ellos y la base caida se queda en 9", async () => {
    vi.stubEnv("STRIPE_PRICE_ID_PRO_19", "");
    expect(await proPriceIsStandard()).toBe(false);
    vi.stubEnv("STRIPE_PRICE_ID_PRO_19", "p19");
    vi.stubEnv("STRIPE_PRICE_ID_PRO_149", "p149");
    expect(await proPriceIsStandard()).toBe(false);
  });

  it("precio visto", () => {
    expect([parseSeen("9"), parseSeen("9.5"), parseSeen(""), parseSeen(null)]).toEqual([9, null, null, null]);
    expect(priceChanged({ kind: "founder", priceId: "p9" }, null)).toBe(false);
    expect(priceChanged({ kind: "standard", priceId: "p19", plan: "monthly" }, 19)).toBe(false);
    expect(priceChanged({ kind: "standard", priceId: "p19", plan: "monthly" }, 9)).toBe(true);
  });
});
