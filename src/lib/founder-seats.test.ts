import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    throw new Error("sin base");
  },
}));

import { FOUNDER_SEATS, chooseProPrice, founderSeats, getFounderSeats, standardActive } from "./founder-seats";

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
