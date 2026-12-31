import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TrackOnMount from "@/components/analytics/TrackOnMount";
import TrackedLink from "@/components/analytics/TrackedLink";
import { Badge, Card } from "@/components/ui";
import CopyButton from "../../prompts/[id]/CopyButton";
import { LOCALES, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { proPriceIsStandard, withProPrice } from "@/lib/founder-seats";
import { buildMetadata, clampDescription, localeOf, withBrand } from "@/lib/seo";
import {
  TUTORIALS_UI,
  TUTORIAL_PROMPTS,
  TUTORIAL_TOOLS,
  getAllTutorials,
  getTutorial,
  hasProPrompt,
  tutorialPromptIds,
  inlinePromptCount,
  videoEmbedUrl,
} from "@/lib/tutorials";

/* Pagina de un tutorial (2026-11-05, D28). Desde el 30 nov 2026 usa la plantilla unica de las
 * paginas internas, la misma de los mods revisados (mods/revisiones/[slug]), por regla de Victor:
 *   Cabecera lima: migas, eyebrow, titulo con la palabra clave en serif, lead, meta, botones (azul
 *   con letra blanca y blanco con borde negro) y, a la derecha, el video vertical 9:16 con borde
 *   negro. Sin video, recuadro negro con la palabra de la portada en lima.
 *   Cuerpo blanco: secciones a la izquierda y la ficha rapida lima fija a la derecha.
 * Sobre lima la letra nunca es blanca. Los precios salen del diccionario de /pricing. */

export const dynamicParams = false;

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => getAllTutorials().map((t) => ({ locale, slug: t.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const tut = getTutorial(slug);
  if (!tut) return {};
  const locale = localeOf(localeParam);
  const c = tut.copy[locale];
  return buildMetadata({
    locale,
    path: `/tutoriales/${tut.slug}`,
    title: withBrand(c.title),
    description: clampDescription(c.summary),
    ogImage: tut.media?.poster,
  });
}

const H2 = "text-[clamp(1.5rem,2.8vw,2rem)] font-extrabold leading-[1.08] tracking-[-0.03em]";
const BTN = "inline-flex items-center justify-center rounded-[var(--radius-sm)] border px-[18px] py-3 text-[15px] font-semibold leading-tight transition-colors";
const BTN_PRIMARY = `${BTN} border-transparent bg-[var(--accent)] font-bold text-white hover:bg-[var(--accent-hover)] hover:text-white`;
const BTN_SECONDARY = `${BTN} border-black bg-white text-black hover:bg-[var(--lime-hover)] hover:text-black`;

function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <>
      <p className="text-eyebrow text-[var(--ink-2)]">{eyebrow}</p>
      <h2 className={H2}>{title}</h2>
      <span className="accent-rule" />
    </>
  );
}

/* Resalta la palabra de la portada dentro del titulo, como la palabra clave de los mods. */
function TitleWithKey({ title, word }: { title: string; word: string }) {
  const key = word.replace(/[.]+$/, "");
  const i = key ? title.indexOf(key) : -1;
  if (i < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, i)}
      <span className="serif-accent">{key}</span>
      {title.slice(i + key.length)}
    </>
  );
}

export default async function TutorialPage({ params }: Props) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const tut = getTutorial(slug);
  if (!tut) notFound();

  const t = TUTORIALS_UI[locale];
  const pricing = withProPrice(getDictionary(locale).pricing, await proPriceIsStandard());
  const learn = getDictionary(locale).learn;
  const lp = (p: string) => `/${locale}${p.startsWith("/") ? p : "/" + p}`;
  const c = tut.copy[locale];
  const promptIds = tutorialPromptIds(tut);
  const promptCount = promptIds.length + inlinePromptCount(tut);
  const embed = videoEmbedUrl(tut.video);
  const showPro = hasProPrompt(tut);
  const signupHref = `${lp("/login")}?next=${encodeURIComponent(lp(`/tutoriales/${tut.slug}`))}`;
  const others = getAllTutorials().filter((o) => o.slug !== tut.slug);
  const toolsText = tut.tools.map((tool) => TUTORIAL_TOOLS[tool].label).join(", ");

  const tierBadge = (id: string) => {
    const tier = TUTORIAL_PROMPTS[id]?.tier ?? "free";
    return <Badge tone="tier">{tier === "pro" ? pricing.tier_pro_name : pricing.tier_free_name}</Badge>;
  };

  const actions = (
    <>
      <a href="#pasos" className={BTN_PRIMARY}>
        {t.cta_steps}
      </a>
      <Link href={lp("/prompts")} className={BTN_SECONDARY}>
        {t.cta_library}
      </Link>
    </>
  );

  const facts: [string, string][] = [
    [t.fact_code, tut.code],
    [t.fact_level, t.level[tut.level]],
    [t.fact_time, `${tut.readingMinutes} ${t.minutes}`],
    [t.fact_steps, String(tut.steps.length)],
    ["Prompts", String(promptCount)],
    [t.tools_label, toolsText],
  ];

  return (
    <div className="text-black">
      <TrackOnMount event="tutorial_opened" props={{ tutorial: tut.slug, locale }} />

      {/* Cabecera lima con el video, igual que mods */}
      <section className="bg-[var(--lime)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-14">
          <div className="grid min-w-0 gap-5">
            <p className="font-mono text-[13px] text-[var(--ink-2)]">
              <Link href={lp("/")} className="hover:text-black hover:underline">
                ← {t.home}
              </Link>{" "}
              /{" "}
              <Link href={lp("/tutoriales")} className="hover:text-black hover:underline">
                {t.eyebrow}
              </Link>
            </p>
            <p className="text-eyebrow text-[var(--ink-2)]">{t.eyebrow} · Creative</p>
            <h1 className="text-balance text-[clamp(2.3rem,5.4vw,4.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
              <TitleWithKey title={c.title} word={c.coverWord} />
            </h1>
            <p className="max-w-[46ch] text-lg leading-relaxed">{c.summary}</p>
            <p className="font-mono text-[12.5px] text-[var(--ink-2)]">
              {tut.code} · {t.level[tut.level]} · {tut.readingMinutes} {t.minutes} · {toolsText}
            </p>
            <div className="flex flex-wrap gap-2.5">{actions}</div>
          </div>
          <figure className="grid justify-items-center gap-2.5">
            {tut.media ? (
              <video
                controls
                preload="metadata"
                playsInline
                poster={tut.media.poster}
                className="block aspect-[9/16] w-full max-w-[340px] rounded-[var(--radius-lg)] border-2 border-black bg-black"
              >
                <source src={tut.media.src} type="video/mp4" />
              </video>
            ) : (
              <div className="flex aspect-[9/16] w-full max-w-[280px] flex-col justify-between rounded-[var(--radius-lg)] border-2 border-black bg-black p-6 lg:max-w-[340px]">
                <span className="text-eyebrow text-[var(--lime)]">
                  {t.eyebrow} · {tut.code}
                </span>
                <span className="break-words text-6xl font-extrabold leading-none tracking-tight text-[var(--lime)]">{c.coverWord}</span>
                <span className="font-mono text-xs text-[var(--lime)]">{toolsText}</span>
              </div>
            )}
            <figcaption className="text-center font-mono text-xs text-[var(--ink-2)]">
              {tut.media ? tut.media.caption[locale] : `${tut.steps.length} ${t.fact_steps.toLowerCase()} · ${t.prompts_count(promptCount)}`}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Cuerpo blanco con la ficha rapida a la derecha */}
      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl items-start gap-14 px-6 pb-[72px] pt-14 text-base leading-relaxed lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="grid min-w-0 gap-10">
            {embed && (
              <section className="grid gap-3">
                <Head eyebrow={t.video_h2} title={c.title} />
                <div className="aspect-video overflow-hidden rounded-[var(--radius-lg)] border-2 border-black bg-black">
                  <iframe
                    src={embed}
                    title={c.title}
                    className="h-full w-full"
                    loading="lazy"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />
                </div>
              </section>
            )}

            <section className="grid gap-3">
              <Head eyebrow={`${tut.code} · 01`} title={t.audience_h2} />
              <p className="max-w-[62ch]">{c.audience}</p>
            </section>

            <section className="grid gap-3">
              <Head eyebrow={`${tut.code} · 02`} title={t.outcome_h2} />
              <ul className="grid max-w-[62ch] list-disc gap-2 pl-[22px] marker:font-bold marker:text-[var(--accent)]">
                {c.outcome.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            {promptIds.length > 0 && (
              <section className="grid gap-3">
                <Head eyebrow={`${tut.code} · ${t.prompts_count(promptIds.length)}`} title={t.prompts_h2} />
                <ul className="divide-y divide-black/10 rounded-[var(--radius-lg)] border border-black/30 px-[22px] py-2">
                  {promptIds.map((id) => (
                    <li key={id} className="py-2.5">
                      <TrackedLink
                        event="tutorial_prompt_clicked"
                        props={{ tutorial: tut.slug, prompt_id: id, locale }}
                        href={lp(`/prompts/${id}`)}
                        className="group flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
                      >
                        <span className="font-mono text-xs font-medium text-[var(--ink-2)]">{id}</span>
                        <span className="min-w-0 flex-1 group-hover:underline">{TUTORIAL_PROMPTS[id]?.title[locale] ?? id}</span>
                        {tierBadge(id)}
                      </TrackedLink>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="pasos" className="grid scroll-mt-24 gap-3">
              <Head eyebrow={`${tut.code} · ${tut.steps.length} ${t.fact_steps.toLowerCase()}`} title={t.steps_h2} />
              <ol className="grid gap-10">
                {tut.steps.map((step, i) => {
                  const s = step.copy[locale];
                  return (
                    <li key={i} className="grid gap-3 border-t border-black/15 pt-6">
                      <span className="inline-flex items-center gap-1.5 justify-self-start rounded-full bg-black px-2.5 py-0.5 font-mono text-[10.5px] uppercase leading-[18px] tracking-[0.08em] text-white">
                        <span className="size-1.5 rounded-full bg-[var(--lime)]" aria-hidden />
                        {t.step_label} {i + 1}
                      </span>
                      <h3 className="text-[21px] font-extrabold leading-[1.2] tracking-[-0.03em]">{s.title}</h3>
                      <p className="max-w-[62ch]">{s.body}</p>

                      {step.promptId && (
                        <TrackedLink
                          event="tutorial_prompt_clicked"
                          props={{ tutorial: tut.slug, prompt_id: step.promptId, locale }}
                          href={lp(`/prompts/${step.promptId}`)}
                          className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[var(--radius-lg)] border border-black/30 bg-white p-4 transition hover:border-black"
                        >
                          <span className="font-mono text-xs font-medium text-[var(--ink-2)]">{step.promptId}</span>
                          <span className="min-w-0 flex-1 text-sm font-semibold">
                            {TUTORIAL_PROMPTS[step.promptId]?.title[locale] ?? step.promptId}
                          </span>
                          {tierBadge(step.promptId)}
                          <span className="w-full text-xs font-medium text-[var(--ink-2)] sm:w-auto">{t.open_prompt}</span>
                        </TrackedLink>
                      )}

                      {step.prompt && (
                        <div className="asai-dark overflow-hidden rounded-[var(--radius-lg)] bg-black">
                          <div className="flex items-center justify-between gap-3 border-b border-white/20 px-4 py-2.5">
                            <span className="text-eyebrow text-[var(--lime)]">{t.prompt_label}</span>
                            <CopyButton text={step.prompt} labelCopy={t.copy} labelCopied={t.copied} />
                          </div>
                          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-relaxed text-white">
                            {step.prompt}
                          </pre>
                        </div>
                      )}

                      {s.data && s.data.length > 0 && (
                        <div className="grid gap-2">
                          <p className="text-eyebrow text-[var(--ink-2)]">{t.data_label}</p>
                          <ul className="grid max-w-[62ch] list-disc gap-1.5 pl-[22px] text-[15px] marker:text-[var(--accent)]">
                            {s.data.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {s.expect && (
                        <div className="grid gap-2">
                          <p className="text-eyebrow text-[var(--ink-2)]">{t.expect_label}</p>
                          <p className="max-w-[62ch] text-[15px]">{s.expect}</p>
                        </div>
                      )}

                      {s.tip && (
                        <p className="max-w-[62ch] rounded-[var(--radius-lg)] bg-[var(--lime)] px-[22px] py-4 text-[15px]">
                          <span className="font-bold">{t.tip_label}:</span> {s.tip}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="asai-dark grid gap-2.5 rounded-[var(--radius-lg)] bg-black p-7 text-white">
              <p className="text-eyebrow text-[var(--lime)]">{t.closing_h2}</p>
              <p>{c.closing}</p>
              <div className={`mt-3 grid gap-4 ${showPro ? "sm:grid-cols-2" : ""}`}>
                <div className="grid content-start gap-2 rounded-[var(--radius-md)] border border-white/30 p-5">
                  <p className="font-semibold">
                    {t.free_h3} · {pricing.tier_free_price} {pricing.tier_free_period}
                  </p>
                  <p className="text-sm">{t.free_body}</p>
                  <Link href={signupHref} className={`${BTN_PRIMARY} mt-2 justify-self-start`}>
                    {t.free_cta}
                  </Link>
                </div>
                {showPro && (
                  <div className="grid content-start gap-2 rounded-[var(--radius-md)] border border-white/30 p-5">
                    <p className="font-semibold">
                      {pricing.tier_pro_name} · {pricing.tier_pro_price} {pricing.tier_pro_period}
                    </p>
                    <p className="text-sm">
                      {t.pro_body} {pricing.tier_pro_tagline}
                    </p>
                    <Link href={lp("/pricing")} className={`${BTN_SECONDARY} mt-2 justify-self-start`}>
                      {learn.cta_pricing}
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {others.length > 0 && (
              <section className="grid gap-3">
                <Head eyebrow={t.eyebrow} title={t.more_h2} />
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {others.map((o) => (
                    <Card key={o.slug} href={lp(`/tutoriales/${o.slug}`)} padding="sm" className="p-5">
                      <p className="text-eyebrow text-[var(--ink-2)]">
                        {o.code} · {t.level[o.level]}
                      </p>
                      <p className="mt-1 font-bold leading-snug">{o.copy[locale].title}</p>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="grid gap-3.5 lg:sticky lg:top-24">
            <div className="grid gap-3.5 rounded-[var(--radius-lg)] bg-[var(--lime)] p-[22px]">
              <p className="text-eyebrow text-[var(--ink-2)]">{t.facts_title}</p>
              <dl className="grid gap-2.5">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-2)]">{k}</dt>
                    <dd className="mt-0.5 break-words text-[15px] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid gap-2.5">{actions}</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
