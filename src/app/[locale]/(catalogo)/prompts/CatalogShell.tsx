"use client";

import {
  createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode,
} from "react";
import Nav from "@/components/Nav";
import PostHogProvider from "@/components/analytics/PostHogProvider";
import AppBottomNav from "@/components/navigation/AppBottomNav";
import AppSidebar from "@/components/navigation/AppSidebar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { QUOTA_STORAGE_KEY, parseQuota } from "@/lib/daily-limit";
import { hasSupabaseSessionCookie } from "@/lib/signup-bar";
import type { ViewerData } from "@/lib/viewer";

/* Marco del catalogo en cache (28 dic 2026). El HTML llega igual para todos, como lo ve un visitante
 * sin cuenta. Aqui, ya en el navegador, se agrega lo personal:
 *   - sin cookie de sesion no se llama al servidor; el contador sale de localStorage;
 *   - con cookie, /api/me trae correo, plan y contador, y salen la cuenta, la barra lateral y, si es
 *     Pro o admin, se quitan franja y candados. */

type Viewer =
  | { status: "anon"; used: number }
  | { status: "loading" }
  | { status: "failed" }
  | { status: "user"; data: ViewerData };

interface ListInfo {
  q: string;
  filters: Record<string, string>;
  total: number;
}

interface CatalogState {
  viewer: Viewer;
  list: ListInfo;
  setList: (info: ListInfo) => void;
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function useCatalog(): CatalogState {
  const state = useContext(CatalogContext);
  if (!state) throw new Error("useCatalog fuera de CatalogShell");
  return state;
}

const noSubscribe = () => () => {};

function localUsed(): number {
  try {
    return parseQuota(localStorage.getItem(QUOTA_STORAGE_KEY));
  } catch {
    return 0;
  }
}

function useViewer(): Viewer {
  const hasSession = useSyncExternalStore(noSubscribe, () => hasSupabaseSessionCookie(document.cookie), () => false);
  const used = useSyncExternalStore(noSubscribe, localUsed, () => 0);
  // undefined: sin respuesta aun; null: la cookie ya no vale; "failed": no se pudo preguntar.
  const [answer, setAnswer] = useState<ViewerData | null | "failed" | undefined>(undefined);

  useEffect(() => {
    if (!hasSession) return;
    const abort = new AbortController();
    fetch("/api/me", { cache: "no-store", signal: abort.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { viewer: ViewerData | null };
        setAnswer(body.viewer);
      })
      .catch(() => {
        if (!abort.signal.aborted) setAnswer("failed");
      });
    return () => abort.abort();
  }, [hasSession]);

  return useMemo<Viewer>(() => {
    if (!hasSession || answer === null) return { status: "anon", used };
    if (answer === undefined) return { status: "loading" };
    if (answer === "failed") return { status: "failed" };
    return { status: "user", data: answer };
  }, [hasSession, answer, used]);
}

interface Props {
  locale: Locale;
  nav: Dictionary["nav"];
  labels: Dictionary["app_nav"];
  footer: ReactNode;
  children: ReactNode;
}

const EMPTY_LIST: ListInfo = { q: "", filters: {}, total: 0 };

export default function CatalogShell({ locale, nav, labels, footer, children }: Props) {
  const viewer = useViewer();
  const [list, setList] = useState<ListInfo>(EMPTY_LIST);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const state = useMemo(() => ({ viewer, list, setList, filtersOpen, setFiltersOpen }), [viewer, list, filtersOpen]);
  const user = viewer.status === "user" ? viewer.data : null;
  // Mientras no se sepa quien es, PostHog no toca la identidad que ya tenga.
  const userId = user ? user.id : viewer.status === "anon" ? null : undefined;

  return (
    <CatalogContext.Provider value={state}>
      <PostHogProvider userId={userId} />
      <div className="asai-site flex min-h-screen flex-col bg-[var(--bg)] text-black">
        <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
          <Nav user={user ? { email: user.email } : null} locale={locale} nav={nav} isAdmin={user?.isAdmin ?? false} />
        </header>
        {/* Misma estructura con y sin sesion (la de AppShell): al llegar la sesion la lista no se vuelve a montar. */}
        <div className="flex flex-1">
          {user && <AppSidebar locale={locale} labels={labels} active="prompts" />}
          <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
        </div>
        {footer}
        {user && (
          <>
            <div aria-hidden="true" className="h-[calc(3.5rem+1px+env(safe-area-inset-bottom))] shrink-0 md:hidden" />
            <AppBottomNav locale={locale} labels={labels} active="prompts" />
          </>
        )}
      </div>
    </CatalogContext.Provider>
  );
}

/** La pagina avisa que lista pinto, para el buscador que vive en el layout. */
export function PublishList({ q, filters, total }: ListInfo) {
  const { setList } = useCatalog();
  const key = JSON.stringify(filters);
  useLayoutEffect(() => {
    setList({ q, filters: JSON.parse(key) as Record<string, string>, total });
  }, [q, key, total, setList]);
  return null;
}
