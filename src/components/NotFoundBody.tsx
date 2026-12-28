import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { Button } from "@/components/ui";

/* Cuerpo del 404 con el personaje ARTO. Lo usan el 404 del sitio y el global. */
export default function NotFoundBody({ locale }: { locale: Locale }) {
  const es = locale === "es";
  return (
    <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center px-6 py-24 text-center">
      <Image src="/brand/arto-character-01.png" alt="ARTO" width={160} height={151} className="h-auto w-36" priority />
      <p className="text-eyebrow mt-8 text-[var(--ink-3)]">404</p>
      <h1 className="text-h1 mt-2">{es ? "Esta página no existe." : "This page does not exist."}</h1>
      <span className="accent-rule mx-auto mt-4" />
      <p className="mt-4 max-w-md text-[var(--ink-2)]">
        {es
          ? "Puede que el enlace esté viejo o que el prompt haya cambiado de ID. La biblioteca sigue ahí."
          : "The link may be stale or the prompt may have a new ID. The library is still there."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href={`/${locale}/prompts`}>{es ? "Ir a la biblioteca" : "Go to the library"}</Button>
        <Button href={`/${locale}`} variant="secondary">{es ? "Inicio" : "Home"}</Button>
      </div>
      <Link href={`/${locale}/roast`} className="mt-6 text-sm text-[var(--ink-2)] hover:text-black">
        {es ? "O prueba el Brand Roast gratis →" : "Or try the free Brand Roast →"}
      </Link>
    </div>
  );
}
