import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { buildMetadata, clampDescription, localeOf, withBrand } from "@/lib/seo";
import { getViewer } from "@/lib/edit-bundle/viewer";
import { canRequest } from "@/lib/peticiones";
import { PETICIONES_COPY } from "@/lib/peticiones-copy";
import { proPriceIsStandard, withProPrice } from "@/lib/founder-seats";
import { PeticionForm } from "./PeticionForm";

/* /peticiones (Victor, 15 dic 2026): los usuarios Pro piden prompts, skills, agentes o servicios
 * y cada peticion entra a 📥 ASAI Entrada en Notion. Solo Pro y planes superiores pueden mandar;
 * Free ve la invitacion a subir a Pro y sin sesion se pide entrar.
 *
 * Plantilla unica de paginas internas (regla de Victor del 30 nov 2026): la de
 * mods/revisiones/[slug]. Cabecera lima con migas, eyebrow, titulo con palabra clave en serif,
 * lead, meta y dos botones; a la derecha, sin video todavia, el recuadro negro con la palabra en
 * lima. Cuerpo blanco con secciones a la izquierda y ficha rapida lima fija a la derecha.
 * Sobre lima la letra nunca es blanca. */

interface Props {
  params: Promise<{ locale: string }>;
}

export const dynamic = "force-dynamic";

const PATH = "/peticiones";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = localeOf(localeParam);
  const c = PETICIONES_COPY[locale];
  return buildMetadata({
    locale,
    path: PATH,
    title: withBrand(c.metaTitle),
    description: clampDescription(c.metaDescription),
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

export default async function PeticionesPage({ params }: Props) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const c = withProPrice(PETICIONES_COPY[locale], await proPriceIsStandard());
  const lp = (path: string) => `/${locale}${path}`;

  const viewer = await getViewer();
  const state: "anon" | "free" | "pro" = !viewer.signedIn ? "anon" : canRequest(viewer.tier) ? "pro" : "free";
  const loginHref = `${lp("/login")}?next=${encodeURIComponent(lp(PATH))}`;
  const pricingHref = `${lp("/pricing")}?from=peticiones`;

  const [primary, secondary] =
    state === "pro"
      ? [{ href: "#formulario", label: c.cta.proPrimary }, { href: lp("/prompts"), label: c.cta.proSecondary }]
      : state === "free"
        ? [{ href: pricingHref, label: c.cta.freePrimary }, { href: lp("/prompts"), label: c.cta.freeSecondary }]
        : [{ href: loginHref, label: c.cta.anonPrimary }, { href: lp("/pricing"), label: c.cta.anonSecondary }];

  const actions = (
    <>
      <Link href={primary.href} className={BTN_PRIMARY}>
        {primary.label}
      </Link>
      <Link href={secondary.href} className={BTN_SECONDARY}>
        {secondary.label}
      </Link>
    </>
  );

  return (
    <div className="text-black">
      {/* Cabecera lima; sin video todavia: recuadro negro con la palabra en lima */}
      <section className="bg-[var(--lime)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-14">
          <div className="grid min-w-0 gap-5">
            <p className="font-mono text-[13px] text-[var(--ink-2)]">
              <Link href={lp("/")} className="hover:text-black hover:underline">
                ← {c.crumbs.home}
              </Link>{" "}
              / {c.crumbs.here}
            </p>
            <p className="text-eyebrow text-[var(--ink-2)]">{c.eyebrow} · Creative</p>
            <h1 className="text-balance text-[clamp(2.3rem,5.4vw,4.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
              {c.h1} <span className="serif-accent">{c.h1Key}</span>
            </h1>
            <p className="max-w-[46ch] text-lg leading-relaxed">{c.lead}</p>
            <p className="font-mono text-[12.5px] text-[var(--ink-2)]">{c.meta}</p>
            <div className="flex flex-wrap gap-2.5">{actions}</div>
          </div>
          <figure className="grid justify-items-center gap-2.5">
            <div className="flex aspect-[9/16] w-full max-w-[280px] flex-col justify-between rounded-[var(--radius-lg)] border-2 border-black bg-black p-6 lg:max-w-[340px]">
              <span className="text-eyebrow text-[var(--lime)]">{c.eyebrow}</span>
              <span className="text-6xl font-extrabold leading-none tracking-tight text-[var(--lime)]">{c.mediaWord}</span>
              <span className="font-mono text-xs text-[var(--lime)]">{c.mediaTag}</span>
            </div>
            <figcaption className="text-center font-mono text-xs text-[var(--ink-2)]">{c.mediaCaption}</figcaption>
          </figure>
        </div>
      </section>

      {/* Cuerpo blanco con la ficha rapida a la derecha */}
      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl items-start gap-14 px-6 pb-[72px] pt-14 text-base leading-relaxed lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="grid min-w-0 gap-10">
            <section id="formulario" className="grid scroll-mt-24 gap-3">
              {state === "pro" ? (
                <>
                  <Head eyebrow={c.sections.formEyebrow} title={c.sections.formTitle} />
                  <PeticionForm t={c.form} lang={locale === "en" ? "en" : "es"} />
                </>
              ) : (
                <div className="asai-dark grid gap-3 rounded-[var(--radius-lg)] bg-black p-7 text-white">
                  <p className="text-eyebrow text-[var(--lime)]">{c.sections.gateEyebrow}</p>
                  <strong className="block text-[clamp(1.25rem,2.4vw,1.6rem)] font-extrabold leading-[1.2] tracking-[-0.02em]">{c.sections.gateTitle}</strong>
                  <p>{state === "free" ? c.sections.gateFree : c.sections.gateAnon}</p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Link href={primary.href} className={BTN_PRIMARY}>
                      {primary.label}
                    </Link>
                  </div>
                </div>
              )}
            </section>
            <section className="grid gap-3">
              <Head eyebrow={c.sections.howEyebrow} title={c.sections.howTitle} />
              <ol className="grid max-w-[62ch] list-decimal gap-2 pl-[22px] marker:font-bold marker:text-[var(--accent)]">
                {c.sections.howSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
            <section className="grid gap-3">
              <Head eyebrow={c.sections.whatEyebrow} title={c.sections.whatTitle} />
              <ul className="grid max-w-[62ch] list-disc gap-2 pl-[22px] marker:font-bold marker:text-[var(--accent)]">
                {c.sections.whatItems.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          </article>
          <aside className="grid gap-3.5 lg:sticky lg:top-24">
            <div className="grid gap-3.5 rounded-[var(--radius-lg)] bg-[var(--lime)] p-[22px]">
              <p className="text-eyebrow text-[var(--ink-2)]">{c.facts.title}</p>
              <dl className="grid gap-2.5">
                {c.facts.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-2)]">{k}</dt>
                    <dd className="mt-0.5 break-words text-[15px] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid gap-2.5">{actions}</div>
            </div>
            <p className="font-mono text-xs text-[var(--ink-3)]">{c.disclaimer}</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
