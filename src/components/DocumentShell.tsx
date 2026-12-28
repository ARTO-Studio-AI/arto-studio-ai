import { Suspense } from "react";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Locale } from "@/i18n/config";
import GaPageViews from "@/components/analytics/GaPageViews";
import CookieBanner from "@/components/CookieBanner";
import "@/app/globals.css";

/* Tipografia (propuesta aprobada por Victor el 2026-10-07, design system de ARTO con la
 * linea visual del sitio publico). Cuatro voces con trabajos distintos, para que haya
 * jerarquia:
 *   Manrope 800      titulares grandes y scores        --font-brand-display
 *   Cormorant        palabra clave, citas, roast       --font-brand-serif (en lugar de
 *                    Garamond                          Romana, que aun no esta en el DS)
 *   Geist            menu, etiquetas, IDs, eyebrows    --font-brand-meta (font-mono)
 *   Inter Tight      texto corrido                     --font-brand-text (font-sans)
 * Sin mono: Victor pidio quitar JetBrains Mono. Se cargan aqui para que el sitio,
 * /admin y /studio compartan variables. */
// Archivos en src/app/fonts (woff2 variables, subconjunto latin, licencia OFL). Se alojan
// en el repo para que el build no dependa de Google Fonts: el 06 y el 07-oct una descarga
// fallida de next/font/google tumbo un build de CI y uno de Vercel.
const manrope = localFont({
  variable: "--font-brand-display",
  src: [{ path: "../app/fonts/Manrope-latin-var.woff2", weight: "600 800", style: "normal" }],
  display: "swap",
});

const interTight = localFont({
  variable: "--font-brand-text",
  src: [{ path: "../app/fonts/InterTight-latin-var.woff2", weight: "400 700", style: "normal" }],
  display: "swap",
});

const geist = localFont({
  variable: "--font-brand-meta",
  src: [{ path: "../app/fonts/Geist-latin-var.woff2", weight: "400 600", style: "normal" }],
  display: "swap",
});

const cormorant = localFont({
  variable: "--font-brand-serif",
  src: [
    { path: "../app/fonts/CormorantGaramond-latin-var.woff2", weight: "500 600", style: "normal" },
    { path: "../app/fonts/CormorantGaramond-Italic-latin-var.woff2", weight: "500 600", style: "italic" },
  ],
  display: "swap",
});

/* <html> y <body> de todo el sitio (28 dic 2026). Antes vivian en src/app/layout.tsx, que leia
 * cabeceras y sesion para el idioma y para PostHog: con eso ninguna pagina podia salir de la cache.
 * Ahora cada arbol lo monta con su idioma ([locale], /admin, /studio, /welcome y el 404 global) y
 * aqui no se lee nada de la peticion. La sesion la ve cada layout que ya la necesitaba. */
export default function DocumentShell({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return (
    <html
      lang={lang}
      className={`${manrope.variable} ${interTight.variable} ${geist.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <CookieBanner locale={lang} />
        <Suspense fallback={null}>
          <GaPageViews />
        </Suspense>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
