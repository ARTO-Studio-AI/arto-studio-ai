import { describe, expect, it } from "vitest";
import { latestTutorial, recentMods, recentSkills, selectWeekPrompts, weekStart } from "./inicio";

const NOW = new Date("2026-11-30T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString();
const p = (id: string, d: number) => ({ id, created_at: daysAgo(d) });

describe("weekStart", () => {
  it("es ahora menos siete dias", () => {
    expect(weekStart(NOW)).toBe("2026-11-23T12:00:00.000Z");
  });
});

describe("selectWeekPrompts", () => {
  it("con seis o mas en la semana muestra seis de la semana y no completa", () => {
    const recent = [p("a", 1), p("b", 2), p("c", 3), p("d", 4), p("e", 5), p("f", 6), p("g", 6.5), p("h", 9)];
    const r = selectWeekPrompts(recent, 14, NOW);
    expect(r.items.map((x) => x.id)).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(r.filled).toBe(false);
    expect(r.weekTotal).toBe(14);
  });

  it("con menos de seis completa con los mas recientes y avisa", () => {
    const recent = [p("a", 1), p("b", 3), p("c", 10), p("d", 20), p("e", 30), p("f", 40), p("g", 50)];
    const r = selectWeekPrompts(recent, 2, NOW);
    expect(r.items.map((x) => x.id)).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(r.filled).toBe(true);
    expect(r.weekTotal).toBe(2);
  });

  it("sin nada en la semana muestra lo mas reciente", () => {
    const r = selectWeekPrompts([p("x", 12), p("y", 15)], 0, NOW);
    expect(r.items.map((x) => x.id)).toEqual(["x", "y"]);
    expect(r.filled).toBe(true);
    expect(r.weekTotal).toBe(0);
  });

  it("ordena por fecha aunque lleguen revueltos", () => {
    const r = selectWeekPrompts([p("viejo", 9), p("nuevo", 0.5), p("medio", 4)], 2, NOW, { min: 3 });
    expect(r.items.map((x) => x.id)).toEqual(["nuevo", "medio", "viejo"]);
  });

  it("el total nunca es menor que los que ya se ven de la semana", () => {
    const r = selectWeekPrompts([p("a", 1), p("b", 2)], 0, NOW);
    expect(r.weekTotal).toBe(2);
  });

  it("el limite de siete dias es inclusivo y una fecha invalida cuenta como vieja", () => {
    const r = selectWeekPrompts([{ id: "borde", created_at: daysAgo(7) }, { id: "mala", created_at: "x" }], 1, NOW, { min: 1 });
    expect(r.items.map((x) => x.id)).toEqual(["borde"]);
    expect(r.filled).toBe(false);
  });
});

describe("latestTutorial", () => {
  it("elige el publishedAt mas reciente", () => {
    const t = latestTutorial([
      { slug: "a", publishedAt: "2026-11-05" },
      { slug: "b", publishedAt: "2026-11-20" },
      { slug: "c", publishedAt: "2026-10-01" },
    ]);
    expect(t?.slug).toBe("b");
  });

  it("en empate gana el ultimo agregado al archivo", () => {
    const t = latestTutorial([
      { slug: "a", publishedAt: "2026-11-05" },
      { slug: "b", publishedAt: "2026-11-05" },
    ]);
    expect(t?.slug).toBe("b");
  });

  it("sin tutoriales es null", () => {
    expect(latestTutorial([])).toBeNull();
  });
});

describe("recentMods", () => {
  it("solo publicados, del lanzamiento mas reciente al mas viejo", () => {
    const mods = [
      { slug: "uno", status: "published", releaseDate: "2026-11-09" },
      { slug: "oculto", status: "hidden", releaseDate: "2026-12-01" },
      { slug: "dos", status: "published", releaseDate: "2026-11-25" },
      { slug: "pronto", status: "coming_soon", releaseDate: "2026-12-10" },
    ];
    expect(recentMods(mods).map((m) => m.slug)).toEqual(["dos", "uno"]);
    expect(recentMods(mods, 1).map((m) => m.slug)).toEqual(["dos"]);
  });
});

describe("recentSkills", () => {
  it("solo publicados, los ultimos del archivo primero", () => {
    const skills = [
      { slug: "a", status: "published" },
      { slug: "b", status: "published" },
      { slug: "c", status: "coming_soon" },
      { slug: "d", status: "published" },
      { slug: "e", status: "hidden" },
    ];
    expect(recentSkills(skills, 2).map((s) => s.slug)).toEqual(["d", "b"]);
    expect(recentSkills(skills).map((s) => s.slug)).toEqual(["d", "b", "a"]);
  });
});
