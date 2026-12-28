"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { keepPlainListingReachable } from "@/lib/catalog-full-load";
import { loadCatalogIndex } from "@/lib/catalog-index-client";
import { catalogPage } from "@/lib/catalog-page";
import type { CatalogIndex } from "@/lib/catalog-search";
import type { CatalogParams } from "@/lib/catalog-views";
import CatalogBody from "./CatalogBody";
import { SearchNotice } from "./SearchNotice";

/* Busqueda por palabra y filtros combinados, resueltos en el navegador (28 dic 2026). El HTML es el
 * mismo para cualquier consulta y sale de la cache; la lista se calcula aqui con el indice de
 * /api/catalogo/v1, que tambien sale de la cache. Asi una rafaga de consultas distintas no ejecuta
 * la pagina ni lee la base. */

interface Props {
  locale: Locale;
  banner: ReactNode;
  lockedTitle: string;
  lockedLabel: string;
}

export default function SearchView({ locale, ...chrome }: Props) {
  const query = useSearchParams().toString();
  const [index, setIndex] = useState<CatalogIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Tambien si el indice falla: la liga al catalogo tiene que servir.
  useEffect(keepPlainListingReachable, []);

  useEffect(() => {
    let alive = true;
    loadCatalogIndex().then(
      (loaded) => alive && setIndex(loaded),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [attempt]);

  // Un parametro repetido: vale el primero, como en el proxy.
  const sp = useMemo(() => {
    const params = new URLSearchParams(query);
    return Object.fromEntries([...new Set(params.keys())].map((key) => [key, params.get(key) ?? ""])) as CatalogParams;
  }, [query]);
  const data = useMemo(() => (index ? catalogPage(index, sp, locale) : null), [index, sp, locale]);

  if (data) return <CatalogBody locale={locale} sp={sp} data={data} {...chrome} />;
  return (
    <SearchNotice
      locale={locale}
      onRetry={failed ? () => { setFailed(false); setAttempt((n) => n + 1); } : undefined}
    />
  );
}
