import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import { getAllTutorials } from "@/lib/tutorials";
import { REVIEWS } from "@/lib/revisiones";
import { getMediaFeed, MEDIA_FEED_LABELS, shortDuration } from "@/lib/media-feed";

/* Tira "Nuevo con video" de la home (30 nov 2026): se alimenta sola, de lo mas nuevo a lo mas
 * viejo, y solo con paginas que tienen material vertical. */

describe("media-feed", () => {
  it("saca la duracion corta del pie", () => {
    expect(shortDuration("El Ep 01 completo, 56 s")).toBe("56 s");
    expect(shortDuration("Video de 80 s")).toBe("80 s");
    expect(shortDuration("Video explicativo")).toBeUndefined();
    expect(shortDuration(undefined)).toBeUndefined();
  });

  it("ordena de lo mas nuevo a lo mas viejo y respeta el limite", () => {
    for (const locale of LOCALES) {
      const feed = getMediaFeed(locale);
      expect(feed.length).toBeLessThanOrEqual(3);
      const dates = feed.map((m) => m.date);
      expect([...dates].sort().reverse()).toEqual(dates);
    }
  });

  it("solo entra lo que tiene poster y las rutas internas llevan idioma", () => {
    const all = getMediaFeed("es", 100);
    const withMedia = getAllTutorials().filter((t) => t.media).length + REVIEWS.filter((r) => r.poster || r.page?.es.media.video).length;
    expect(all.length).toBe(withMedia);
    for (const m of all) {
      expect(m.poster).toMatch(/^\//);
      expect(m.href.startsWith("/es/") || m.href.startsWith("https://")).toBe(true);
    }
  });

  it("una pagina nueva con video aparece primero sin tocar la home", () => {
    const base = getAllTutorials()[0];
    const nueva = { ...base, slug: "nueva", publishedAt: "2099-01-01", media: { src: "/v.mp4", poster: "/p.jpg", caption: { es: "Video, 30 s", en: "Video, 30 s" } } };
    const feed = getMediaFeed("es", 3, [...getAllTutorials(), nueva], REVIEWS);
    expect(feed[0]).toMatchObject({ key: "tutorial:nueva", href: "/es/tutoriales/nueva", video: "/v.mp4", duration: "30 s" });
  });

  it("tiene textos en los dos idiomas", () => {
    for (const locale of LOCALES) {
      const l = MEDIA_FEED_LABELS[locale];
      expect(l.h2 && l.eyebrow && l.intro && l.kind.tutorial && l.kind.review).toBeTruthy();
    }
  });
});
