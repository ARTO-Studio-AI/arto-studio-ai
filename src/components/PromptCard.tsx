import Link from "next/link";
import LockIcon from "@/components/LockIcon";
import DifficultyChip from "@/components/DifficultyChip";
import { Badge } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import { AI_GROUP_LABEL_ES, DIFFICULTY_LABEL_ES, VERTICAL_LABEL_ES } from "@/lib/i18n";
import {
  AI_GROUPS,
  CATEGORY_STYLES,
  DIFFICULTY_STYLES,
  TIER_STYLES,
  VERTICALS,
  aiGroupOf,
  type Prompt,
} from "@/types/prompt";

/* Tarjeta de un prompt del catalogo. Salio de /prompts el 30 nov 2026 para que /inicio (D28)
 * pinte la misma tarjeta sin copiarla; el marcado es el mismo que tenia el catalogo.
 * Una tarjeta Pro con candado (visitantes y Free) se ve y abre la ficha en vista previa. */

interface Props {
  prompt: Pick<Prompt, "id" | "title_en" | "title_es" | "category" | "ai_model" | "difficulty" | "tier" | "is_featured">;
  locale: Locale;
  locked: boolean;
  lockedTitle: string;
  lockedLabel: string;
}

export default function PromptCard({ prompt: p, locale, locked, lockedTitle, lockedLabel }: Props) {
  const es = locale === "es";
  const title = es ? p.title_es : p.title_en;
  const cat = CATEGORY_STYLES[p.category];
  const tier = TIER_STYLES[p.tier];
  const aiGroup = aiGroupOf(p.ai_model);
  const aiInfo = AI_GROUPS[aiGroup];
  const categoryLabel = es ? VERTICAL_LABEL_ES[p.category] ?? VERTICALS[p.category].label_en : VERTICALS[p.category].label_en;
  const difficultyLabel = es
    ? DIFFICULTY_LABEL_ES[p.difficulty] ?? DIFFICULTY_STYLES[p.difficulty].label
    : DIFFICULTY_STYLES[p.difficulty].label;
  const aiLabel = es ? AI_GROUP_LABEL_ES[aiGroup] ?? aiInfo.label : aiInfo.label;

  return (
    <Link
      href={`/${locale}/prompts/${p.id}`}
      className="group relative block h-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--line)] bg-white p-4 transition hover:-translate-y-0.5 hover:border-black hover:shadow-[var(--shadow-md)]"
      title={locked ? lockedTitle : undefined}
      data-locked={locked ? "true" : undefined}
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-[var(--ink-2)]">{p.id}</span>
        <div className="flex items-center gap-1.5">
          {p.is_featured && <span title="Editor's pick" className="text-[var(--accent)]" aria-label="Featured">★</span>}
          <Badge tone={p.tier === "free" ? "tier" : "inverse"} dot={locked ? false : undefined}>
            {locked && <LockIcon className="h-2.5 w-2.5" />}
            {tier.label}
          </Badge>
        </div>
      </div>
      <h3 className="mt-2 line-clamp-2 font-medium">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        <span className={`rounded-full ${cat.chip} px-2 py-0.5 font-medium`}>{categoryLabel}</span>
        <DifficultyChip level={p.difficulty} label={difficultyLabel} />
        <span className={`rounded-full ${aiInfo.chip} px-2 py-0.5`}>{aiLabel}</span>
      </div>
      {locked && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-2)] group-hover:text-[var(--accent)]">
          <LockIcon className="h-3 w-3" />
          {lockedLabel}
        </p>
      )}
    </Link>
  );
}
