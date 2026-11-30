import type { Locale } from "@/i18n/config";
import { getAllTutorials, type Tutorial } from "@/lib/tutorials";
import { REVIEWS, reviewHref, type Review } from "@/lib/revisiones";

/* Videos en la home (Victor, 30 nov 2026): «a estas paginas se les podria dar mas visibilidad
 * porque tienen video ... que se vayan colocando las ultimas versiones de paginas, mods y eso que
 * tengan material multimedia». La tira de la home junta las paginas internas que tienen video o
 * poster vertical (tutoriales con `media` y revisiones con `poster`), de la mas nueva a la mas
 * vieja. Se alimenta sola: un tutorial o una revision nueva con video aparece primero sin tocar la
 * home. Ver docs/DECISIONES.md. */

export type MediaKind = "tutorial" | "review";

export interface MediaItem {
  key: string;
  kind: MediaKind;
  /** AAAA-MM-DD: publishedAt del tutorial o reviewedOn de la revision. */
  date: string;
  title: string;
  /** Ruta con idioma (vive aqui) o URL absoluta (revision en otro sitio). */
  href: string;
  poster: string;
  /** MP4 vertical propio. Sin video, la tarjeta muestra solo el poster. */
  video?: string;
  /** Duracion corta para la etiqueta ("56 s"). */
  duration?: string;
}

export const MEDIA_FEED_LIMIT = 3;

/** Saca "56 s" de un pie como "El Ep 01 completo, 56 s" o "Video de 80 s". */
export function shortDuration(text: string | undefined): string | undefined {
  const m = text?.match(/(\d+)\s*s\b/);
  return m ? `${m[1]} s` : undefined;
}

function fromTutorial(t: Tutorial, locale: Locale): MediaItem | null {
  if (!t.media) return null;
  return {
    key: `tutorial:${t.slug}`,
    kind: "tutorial",
    date: t.publishedAt,
    title: t.copy[locale].title,
    href: `/${locale}/tutoriales/${t.slug}`,
    poster: t.media.poster,
    video: t.media.src,
    duration: shortDuration(t.media.caption[locale]),
  };
}

function fromReview(r: Review, locale: Locale): MediaItem | null {
  const video = r.page?.[locale].media.video;
  const poster = video?.poster ?? r.poster?.src;
  if (!poster) return null;
  return {
    key: `review:${r.slug}`,
    kind: "review",
    date: r.reviewedOn,
    title: r.copy[locale].title,
    href: reviewHref(r, locale),
    poster,
    video: video?.src,
    duration: shortDuration(r.copy[locale].video),
  };
}

/** Todas las paginas con material vertical, de la mas nueva a la mas vieja. Empates: tutorial
 * primero y luego el orden de las listas de origen. */
export function getMediaFeed(
  locale: Locale,
  limit: number = MEDIA_FEED_LIMIT,
  tutorials: readonly Tutorial[] = getAllTutorials(),
  reviews: readonly Review[] = REVIEWS,
): MediaItem[] {
  const items = [
    ...tutorials.map((t) => fromTutorial(t, locale)),
    ...reviews.map((r) => fromReview(r, locale)),
  ].filter((x): x is MediaItem => x !== null);
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.date.localeCompare(a.item.date) || a.i - b.i)
    .map(({ item }) => item)
    .slice(0, limit);
}

export const MEDIA_FEED_LABELS: Record<Locale, { eyebrow: string; h2: string; intro: string; kind: Record<MediaKind, string>; play: string; tutorials: string; mods: string }> = {
  es: {
    eyebrow: "Nuevo con video",
    h2: "Lo último que publicamos",
    intro: "Tutoriales con los prompts completos y revisiones de mods. Cada uno con su video.",
    kind: { tutorial: "Tutorial", review: "Mod revisado" },
    play: "Ver",
    tutorials: "Todos los tutoriales →",
    mods: "Todos los mods →",
  },
  en: {
    eyebrow: "New, with video",
    h2: "Our latest releases",
    intro: "Tutorials with the full prompts and mod reviews. Each one with its video.",
    kind: { tutorial: "Tutorial", review: "Reviewed mod" },
    play: "Watch",
    tutorials: "All tutorials →",
    mods: "All mods →",
  },
};
