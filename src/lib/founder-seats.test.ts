import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    throw new Error("sin base");
  },
}));

import { FOUNDER_SEATS, founderSeats, getFounderSeats } from "./founder-seats";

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
