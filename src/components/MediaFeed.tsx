"use client";

import { useRef } from "react";
import type { MediaItem } from "@/lib/media-feed";

/* Tira "Nuevo con video" de la home (Victor, 30 nov 2026). Marca v2.0: panel negro (la pagina
 * ya es lima) con letra blanca, tarjetas 9:16 y etiqueta lima con letra negra.
 * El video no se descarga hasta que alguien pasa el cursor (preload="none"): la home no carga los
 * MP4 de 6 a 11 MB. En celular se ve el poster y el toque lleva a la pagina, donde esta el video
 * con sonido. Con prefers-reduced-motion no se reproduce nada. */

export interface MediaFeedCardLabels {
  kind: Record<MediaItem["kind"], string>;
  play: string;
}

function MediaFeedCard({ item, labels }: { item: MediaItem; labels: MediaFeedCardLabels & { dateText: string } }) {
  const ref = useRef<HTMLVideoElement>(null);
  const external = !item.href.startsWith("/");

  const start = () => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  };
  const stop = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };

  return (
    <a
      href={item.href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      onMouseEnter={start}
      onMouseLeave={stop}
      onFocus={start}
      onBlur={stop}
      className="group grid min-w-0 content-start gap-3 text-white"
    >
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] border-2 border-white/20 bg-black group-hover:border-[var(--lime)]">
        {item.video ? (
          <video
            ref={ref}
            muted
            loop
            playsInline
            preload="none"
            poster={item.poster}
            aria-hidden="true"
            tabIndex={-1}
            className="block aspect-[9/16] w-full object-cover"
          >
            <source src={item.video} type="video/mp4" />
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.poster} alt="" loading="lazy" className="block aspect-[9/16] w-full object-cover" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[var(--lime)] px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-black">
          {labels.kind[item.kind]}
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-black">
          ▶ {labels.play}
          {item.duration ? ` · ${item.duration}` : ""}
        </span>
      </div>
      <p className="font-mono text-xs text-white">{labels.dateText}</p>
      <h3 className="line-clamp-3 text-lg font-extrabold leading-snug group-hover:underline">{item.title}</h3>
    </a>
  );
}

export default function MediaFeed({
  items,
  labels,
  dates,
}: {
  items: MediaItem[];
  labels: MediaFeedCardLabels;
  /** Fecha ya formateada por item.key (se formatea en el servidor para no variar por zona). */
  dates: Record<string, string>;
}) {
  return (
    <ul className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0">
      {items.map((item) => (
        <li key={item.key} className="w-[62%] shrink-0 snap-start sm:w-auto">
          <MediaFeedCard item={item} labels={{ ...labels, dateText: dates[item.key] ?? item.date }} />
        </li>
      ))}
    </ul>
  );
}
