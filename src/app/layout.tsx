import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE_PATH, SITE_NAME, absoluteUrl, siteUrl } from "@/lib/seo";

/* Global defaults. Every page under [locale] overrides title, description,
 * canonical, hreflang and Open Graph through src/lib/seo.ts; these values
 * only reach the routes outside the locale tree (/studio, /upgrade,
 * /welcome, /admin). metadataBase makes every relative URL absolute against
 * the canonical origin. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: `${SITE_NAME} · What we use at ARTO, ready to copy`,
  description:
    "We give you the prompts, skills and AI systems we use at ARTO, tested and ready to copy. For entrepreneurs and small teams who want to work faster.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} · What we use at ARTO, ready to copy`,
    description:
      "We give you the prompts, skills and AI systems we use at ARTO, tested and ready to copy. For entrepreneurs and small teams who want to work faster.",
    images: [{ url: absoluteUrl(DEFAULT_OG_IMAGE_PATH), width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image" },
};

/* Paso directo. <html> y <body> los pone DocumentShell en el layout de cada arbol, que si conoce su
 * idioma. No leer aqui cookies() ni headers(): volveria dinamicas todas las paginas, tambien el
 * catalogo en cache (docs/DECISIONES.md, 28 dic 2026). */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
