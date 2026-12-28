"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import PromptCard from "@/components/PromptCard";
import PromptQuota from "@/components/PromptQuota";
import type { Locale } from "@/i18n/config";
import type { Lang } from "@/lib/i18n";
import type { Prompt } from "@/types/prompt";
import KeywordSearch from "./KeywordSearch";
import SmartSearch from "./SmartSearch";
import { useCatalog } from "./CatalogShell";

/* Las piezas del catalogo que cambian segun quien mira. Sin sesion quedan como vienen en el HTML. */

/** Contador de hoy e invitacion a crear cuenta. */
export function QuotaAndSignup({ locale }: { locale: Locale }) {
  const { viewer } = useCatalog();
  if (viewer.status === "user") {
    return viewer.data.used === null ? null : <PromptQuota locale={locale} used={viewer.data.used} />;
  }
  if (viewer.status !== "anon") return null;
  return (
    <>
      <PromptQuota locale={locale} used={viewer.used} />
      <Link
        prefetch={false}
        href={`/${locale}/login?next=${encodeURIComponent(`/${locale}/prompts`)}`}
        className="inline-flex items-center gap-2 rounded-full border border-black/30 bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:border-black"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
        {locale === "es" ? "Crea tu cuenta gratis para guardar tus favoritos" : "Create your free account to save your favorites"}
      </Link>
    </>
  );
}

/** Franja de Pro: fuera para quien ya tiene todo. */
export function UnlessUnlimited({ children }: { children: ReactNode }) {
  const { viewer } = useCatalog();
  return viewer.status === "user" && viewer.data.unlimited ? null : children;
}

type CardPrompt = Pick<Prompt, "id" | "title_en" | "title_es" | "category" | "ai_model" | "difficulty" | "tier" | "is_featured">;

export function CatalogCards({ prompts, locale, lockedTitle, lockedLabel }: { prompts: CardPrompt[]; locale: Locale; lockedTitle: string; lockedLabel: string }) {
  const { viewer } = useCatalog();
  const unlimited = viewer.status === "user" && viewer.data.unlimited;
  return (
    <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {prompts.map((p) => (
        <li key={p.id}>
          <PromptCard prompt={p} locale={locale} locked={p.tier !== "free" && !unlimited} lockedTitle={lockedTitle} lockedLabel={lockedLabel} />
        </li>
      ))}
    </ul>
  );
}

/** Los dos buscadores. Viven en el layout para no perder el foco ni lo escrito al cambiar de lista. */
export function CatalogSearch({ lang }: { lang: Lang }) {
  const { list } = useCatalog();
  return (
    <div className="order-2">
      <div className="mt-6">
        <KeywordSearch lang={lang} q={list.q} filters={list.filters} resultsCount={list.total} />
      </div>
      <div className="mt-4"><SmartSearch lang={lang} /></div>
    </div>
  );
}

/** Filtros plegados del celular. Recuerda si estaban abiertos al pasar de una lista a otra. */
export function MobileFilters({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const { filtersOpen, setFiltersOpen } = useCatalog();
  return (
    <details
      open={filtersOpen}
      onToggle={(e) => setFiltersOpen(e.currentTarget.open)}
      className="group mt-4 rounded-[var(--radius-lg)] border border-[var(--line)] bg-white text-sm sm:hidden"
    >
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 font-medium [&::-webkit-details-marker]:hidden">
        <span>
          {label}
          {count > 0 && <span className="ml-2 rounded-full bg-black px-2 py-0.5 text-xs text-white">{count}</span>}
        </span>
        <span aria-hidden="true" className="transition group-open:rotate-180">↓</span>
      </summary>
      <div className="space-y-3 border-t border-[var(--line)] p-4">{children}</div>
    </details>
  );
}
