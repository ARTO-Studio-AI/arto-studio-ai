import { describe, expect, it } from "vitest";
import { faqLd, itemListLd, offerLd, organizationLd, serializeJsonLd, softwareLd } from "./json-ld";

describe("json-ld", () => {
  it("escapa < para no cerrar el script", () => {
    const s = serializeJsonLd([faqLd([{ q: "</script><b>", a: "x" }])]);
    expect(s).not.toContain("<");
    expect(JSON.parse(s)["@graph"][0].mainEntity[0].name).toBe("</script><b>");
  });
  it("usa URL absolutas con idioma", () => {
    expect(itemListLd("es", [{ name: "A", path: "/skills/a" }])).toMatchObject({
      numberOfItems: 1, itemListElement: [{ position: 1, url: "https://creative.artostudio.ai/es/skills/a" }],
    });
  });
  it("precios en USD, sin calificaciones inventadas", () => {
    const app = softwareLd({ locale: "en", path: "/roast", name: "R", description: "d", offers: offerLd({ usd: 0, url: "https://x.y" }) });
    expect(app.offers).toMatchObject({ price: "0.00", priceCurrency: "USD" });
    expect(JSON.stringify([app, organizationLd()])).not.toMatch(/aggregateRating|review/i);
  });
});
