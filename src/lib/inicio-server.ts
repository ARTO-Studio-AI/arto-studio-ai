/* Prompts recientes para /inicio (D28, 30 nov 2026). Solo servidor.
 *
 * Se leen con la llave publica y sin cookies, como pro-count.ts: las columnas de la tarjeta y
 * created_at son legibles para anon (migracion 0017) y RLS sigue aplicando, asi que solo salen
 * publicados. Sin cookies se puede guardar en el Data Cache de Next una hora, igual que las
 * cifras de la home (getHomeFigures): /inicio no le pega a la base en cada visita para esto.
 * Si la consulta falla se lanza dentro de la cache (no se guarda el fallo) y afuera se devuelve
 * null: la seccion se oculta y la pagina sigue. */
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Prompt } from "@/types/prompt";
import { WEEK_CARDS, weekStart } from "./inicio";

export const INICIO_REVALIDATE_S = 3600;
/* Se piden de sobra para completar la fila cuando la semana trae pocos. */
const RECENT_LIMIT = WEEK_CARDS * 2;

export interface InicioPrompts {
  recent: Prompt[];
  /** Publicados en los ultimos siete dias, contados en la base. */
  weekTotal: number;
}

async function loadInicioPrompts(): Promise<InicioPrompts> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("Supabase env ausente");
  const sb = createClient(url, anon, { auth: { autoRefreshToken: false, persistSession: false } });
  const since = weekStart(new Date());
  const [recentRes, weekRes] = await Promise.all([
    sb
      .from("prompts")
      .select("id, title_en, title_es, category, subcategory, ai_model, difficulty, tier, tags, is_featured, created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(RECENT_LIMIT),
    sb
      .from("prompts")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .gte("created_at", since),
  ]);
  if (recentRes.error) throw new Error(recentRes.error.message);
  if (weekRes.error) throw new Error(weekRes.error.message);
  return { recent: (recentRes.data ?? []) as Prompt[], weekTotal: weekRes.count ?? 0 };
}

const cached = unstable_cache(loadInicioPrompts, ["inicio-prompts-v1"], {
  revalidate: INICIO_REVALIDATE_S,
  tags: ["inicio-prompts"],
});

/** Prompts recientes y conteo de la semana, o null si no se pudieron leer. */
export async function getInicioPrompts(): Promise<InicioPrompts | null> {
  try {
    return await cached();
  } catch (error) {
    console.warn("[inicio] sin prompts recientes:", String(error));
    return null;
  }
}
