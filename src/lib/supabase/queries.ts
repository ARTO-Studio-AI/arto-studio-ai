import type { Prompt } from "@/types/prompt";
import { createClient } from "./server";
import { createAdminClient } from "./admin";

/* El texto del prompt (prompt_en, prompt_es) ya no se lee con la llave publica ni con la
 * sesion del usuario: la migracion 0017 se lo quita a anon y authenticated, porque con la
 * anon key cualquiera leia los 2,265 prompts Pro (2026-10-12). Se lee aqui con service
 * role, solo en el servidor; la pagina decide que mostrar segun el plan de quien la ve.
 * service role se salta RLS, asi que el filtro de publicados va explicito. */
export async function getPrompt(id: string) {
  const sb = createAdminClient();
  const { data, error } = await sb
    .from("prompts")
    .select(
      "id, title_en, title_es, prompt_en, prompt_es, category, subcategory, ai_model, difficulty, tags, tier, version, author, use_case, expected_output, view_count, copy_count, favorite_count, is_published, created_at, updated_at, is_featured, featured_at, featured_reason",
    )
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Prompt | null;
}

export async function getStats() {
  const sb = await createClient();
  const { count: total } = await sb
    .from("prompts")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true);
  return { total: total ?? 0 };
}

export async function getFeaturedPrompts(limit = 12) {
  const sb = await createClient();
  const { data, error } = await sb
    .from("prompts")
    .select("id, title_en, title_es, category, subcategory, ai_model, difficulty, tier, tags, is_featured, use_case")
    .eq("is_published", true)
    .eq("is_featured", true)
    .order("featured_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as Prompt[];
}

export async function getDistinctAiModels(): Promise<string[]> {
  const sb = await createClient();
  const { data } = await sb.from("prompts").select("ai_model").eq("is_published", true).limit(2500);
  const set = new Set<string>();
  for (const r of data ?? []) if (r?.ai_model) set.add(r.ai_model as string);
  return [...set].sort();
}
