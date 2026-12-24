import { getCatalog } from "@/lib/catalogo/efectivo";
import { FALLBACK_PROMPTS, type PlanFigures } from "./plan-figures";
import { getSignupStats } from "./signup-stats";

/** Cifras vivas de los planes: prompts de la base (cache de una hora) y skills del catalogo. Nunca lanza. */
export async function getPlanFigures(): Promise<PlanFigures> {
  const [stats, catalog] = await Promise.all([getSignupStats(), getCatalog()]);
  const { total, free } = stats ?? FALLBACK_PROMPTS;
  const skills = catalog.publicSkills().filter((s) => s.status === "published" && catalog.accessOf(s.slug) !== "cuenta").length;
  return { total, free, pro: total - free, skills };
}
