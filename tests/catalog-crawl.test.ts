import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { catalogQuery, isCrawlerOnFilterCombo } from "@/lib/catalog-crawl";

const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
const combo = (query: string, ua: string | null, path = "/es/prompts") => isCrawlerOnFilterCombo(path, new URLSearchParams(query), ua);

/** Mismo criterio que Google: * es cualquier cosa y la regla se compara desde el inicio. */
function blocked(url: string): boolean {
  const rules = [robots().rules].flat().flatMap((r) => r.disallow ?? []);
  return rules.some((rule) => new RegExp("^" + rule.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")).test(url));
}

describe("catalogQuery", () => {
  it("da la misma URL sin importar el orden de los filtros", () => {
    expect(catalogQuery({ tier: "free", category: "branding" })).toBe("category=branding&tier=free");
  });
  it("omite vacios y page=1, conserva las demas paginas", () => {
    expect(catalogQuery({ category: "", tier: "pro", page: "1" })).toBe("tier=pro");
    expect(catalogQuery({ page: "2" })).toBe("page=2");
  });
});

describe("robots.txt", () => {
  it("cierra las combinaciones de filtros", () => {
    expect(blocked("/es/prompts?category=branding&tier=free")).toBe(true);
    expect(blocked("/en/prompts?difficulty=expert&tool=claude&page=2")).toBe(true);
  });
  it("deja abiertos el listado, un filtro, la paginacion, las fichas y las ligas con UTM", () => {
    for (const url of ["/es/prompts", "/es/prompts?category=branding", "/es/prompts?category=branding&page=2", "/es/prompts?page=3", "/es/prompts/BR-0003", "/es/prompts?utm_source=ig&utm_medium=social"]) {
      expect(blocked(url), url).toBe(false);
    }
  });
});

describe("isCrawlerOnFilterCombo", () => {
  it("corta a los rastreadores en combinaciones", () => {
    for (const ua of [GOOGLE, "Mozilla/5.0 (compatible; bingbot/2.0)", "GPTBot/1.2", "Bytespider"]) {
      expect(combo("category=branding&tier=free", ua), ua).toBe(true);
    }
  });
  it("no toca a personas, telefonos Cubot, vistas previas ni peticiones sin user agent", () => {
    for (const ua of [CHROME, "Mozilla/5.0 (Linux; Android 13; CUBOT NOTE 30) Chrome/120.0 Mobile", "Twitterbot/1.0", "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)", "AdsBot-Google (+http://www.google.com/adsbot.html)", null]) {
      expect(combo("category=branding&tier=free", ua), String(ua)).toBe(false);
    }
  });
  it("deja pasar un solo filtro y las fichas", () => {
    expect(combo("category=branding&page=2", GOOGLE)).toBe(false);
    expect(combo("category=branding&tier=free", GOOGLE, "/es/prompts/BR-0003")).toBe(false);
  });
});
