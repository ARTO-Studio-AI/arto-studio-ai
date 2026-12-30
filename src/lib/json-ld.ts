import type { Locale } from "@/i18n/config";
import { absoluteUrl, DEFAULT_OG_IMAGE_PATH, localizedPath, SITE_NAME, siteUrl } from "./seo";

/* Datos estructurados (schema.org) de las paginas principales (24 dic 2026, pedido de Alicia).
 * Logica pura: cada funcion devuelve un objeto y <JsonLd> lo pinta. Reglas:
 *  - Solo lo que la pagina muestra: precios y preguntas salen del mismo diccionario.
 *  - Nada de aggregateRating ni review: no hay resenas publicas verificables.
 *  - El FAQ compartido (dict.home.faq) se marca solo en /pricing; Google pide marcar una sola
 *    vez las preguntas que se repiten en varias paginas. */

export type JsonLdNode = { "@type": string } & Record<string, unknown>;

const ORG_ID = () => `${siteUrl()}/#organization`;
const pageUrl = (locale: Locale, path: string) => absoluteUrl(localizedPath(locale, path));

export function organizationLd(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORG_ID(),
    name: SITE_NAME,
    url: siteUrl(),
    logo: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
    parentOrganization: { "@type": "Organization", name: "ARTO Group", url: "https://artogroup.com" },
  };
}

export function websiteLd(locale: Locale): JsonLdNode {
  return { "@type": "WebSite", name: SITE_NAME, url: pageUrl(locale, "/"), inLanguage: locale, publisher: { "@id": ORG_ID() } };
}

/** Precio mensual en USD. `monthly` agrega la especificacion de cobro por mes. */
export function offerLd(o: { name?: string; usd: number; url: string; monthly?: boolean }): JsonLdNode {
  return {
    "@type": "Offer",
    ...(o.name ? { name: o.name } : {}),
    price: o.usd.toFixed(2),
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: o.url,
    ...(o.monthly
      ? { priceSpecification: { "@type": "UnitPriceSpecification", price: o.usd.toFixed(2), priceCurrency: "USD", unitCode: "MON", billingIncrement: 1 } }
      : {}),
  };
}

export function softwareLd(i: { locale: Locale; path: string; name: string; description: string; category?: string; offers: JsonLdNode | JsonLdNode[] }): JsonLdNode {
  return {
    "@type": "SoftwareApplication",
    name: i.name,
    description: i.description,
    url: pageUrl(i.locale, i.path),
    image: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
    applicationCategory: i.category ?? "DesignApplication",
    operatingSystem: "Web",
    inLanguage: i.locale,
    publisher: { "@id": ORG_ID() },
    offers: i.offers,
  };
}

export function productLd(i: { locale: Locale; path: string; name: string; description: string; offers: JsonLdNode[] }): JsonLdNode {
  return {
    "@type": "Product",
    name: i.name,
    description: i.description,
    url: pageUrl(i.locale, i.path),
    image: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: i.offers,
  };
}

export function faqLd(faq: readonly { q: string; a: string }[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function itemListLd(locale: Locale, items: readonly { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: pageUrl(locale, it.path) })),
  };
}

/** Migas de pan de una ficha: es lo que Google puede mostrar en el resultado (30 dic 2026). */
export function breadcrumbLd(locale: Locale, items: readonly { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: pageUrl(locale, it.path) })),
  };
}

/** Texto listo para el <script>: escapa «<» para que ningun texto cierre la etiqueta. */
export function serializeJsonLd(nodes: readonly JsonLdNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
