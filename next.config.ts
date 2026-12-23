import type { NextConfig } from "next";

/* Allow next/image to source from Supabase Storage. Without this the
 * homepage "From the journal" cards (which render blog_post.image_url
 * from the content-images bucket) crash the build with the
 * "hostname not configured" error. The public Storage CDN sits at
 *   https://<project-ref>.supabase.co/storage/v1/object/public/...
 * so we whitelist *.supabase.co. */
const SUPABASE_HOSTNAME = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
).hostname;

/* Canonical domain (decision D6, 10 sep 2026). Every legacy host 301s here
 * keeping path and query. Vercel preview deployments have hosts like
 * arto-studio-ai-git-<branch>-<team>.vercel.app which do not match the exact
 * regexes below, so previews keep working without a redirect. */
const CANONICAL_HOST = "creative.artostudio.ai";
const LEGACY_HOSTS = ["arto-studio-ai.vercel.app", "library.artostudio.ai"];

/* Cabeceras de seguridad basicas (prelanzamiento, 2026-10-12). Sin CSP todavia: PostHog,
 * Stripe y las imagenes de Supabase necesitan una lista cuidada y se hace aparte.
 * HSTS ya lo pone Vercel. */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      ...LEGACY_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replace(/\./g, "\\.") }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        statusCode: 301 as const,
      })),
      /* /upgrade era el flujo Starter legacy ($99/$299/$799 y "trial calls") que ya
       * no se vende (D7, 11 sep 2026). 301 a /pricing; el proxy manda de ahi a
       * /<locale>/pricing segun el idioma del visitante. El API
       * /api/stripe/checkout sigue vivo para los clientes existentes. */
      { source: "/upgrade", destination: "/pricing", statusCode: 301 as const },
      { source: "/upgrade/:path*", destination: "/pricing", statusCode: 301 as const },
      /* /sign-in y parecidos (23 dic 2026): son las rutas de Clerk y de otros sitios, y la
       * gente las escribe a mano. Daban 404; ahora llevan a /login, con o sin idioma. */
      ...["sign-in", "signin", "sign-up", "signup", "registro"].flatMap((r) => [
        { source: `/${r}`, destination: "/login", statusCode: 301 as const },
        { source: `/:locale(es|en)/${r}`, destination: "/:locale/login", statusCode: 301 as const },
      ]),
    ];
  },
  /* Imagenes OG (2026-10-07): fuentes TTF y PNG de marca que se leen del repo en tiempo
   * de ejecucion (src/lib/og-kit.tsx). Se incluyen en el trazado de todas las funciones. */
  outputFileTracingIncludes: {
    "/**": ["./src/app/_og/**"],
    /* ARTO Edit Bundle #1 (Victor, 27 oct 2026): los .skill y el .zip viven fuera de public/ y solo los lee
     * la ruta de descarga, que revisa sesion y la regla de fecha o Pro. */
    "/api/skill-downloads/[slug]": ["./private/skills/**"],
    /* MOD01 en Pro (18 nov 2026, D37): el zip del mod solo lo lee su ruta de descarga. */
    "/api/mod-downloads/[slug]": ["./private/mods/**"],
    /* Paginas de detalle de los mods (18 nov 2026): el texto vive en src/content/mods/*.md. */
    "/[locale]/mods/[slug]": ["./src/content/mods/**"],
    "/sitemap.xml": ["./src/content/mods/**"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: SUPABASE_HOSTNAME,
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
