"use client";

import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui";
import { track } from "@/lib/analytics";
import { currentPromo } from "@/components/promo/promo-store";
import type { Locale } from "@/i18n/config";

/* CTA de Pro en /pricing. Es un <a> plano (no <Link>) por H-42: las rutas /api/
 * no se prefetchean. Manda checkout_started en el clic, antes de que el servidor
 * cree la sesion de Stripe; checkout_completed lo dispara el webhook (PR #59).
 * Con una promo vigente manda ademas promo_cta_clicked (placement "pricing", con su
 * promo_id); el descuento lo aplica el servidor del checkout, no este clic. */

export default function ProCheckoutButton({
  href,
  locale,
  signedIn,
  className = "",
  variant = "primary",
  priceUsd = 9,
  children,
}: {
  href: string;
  locale: Locale;
  signedIn: boolean;
  className?: string;
  /** "white" dentro de la tarjeta azul de Pro (marca v2.0). */
  variant?: "primary" | "white";
  priceUsd?: number;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={buttonClass(variant, "md", className)}
      onClick={() => {
        track("checkout_started", { plan: "pro", price_usd: priceUsd, locale, signed_in: signedIn });
        const promo = currentPromo();
        if (promo?.active) track("promo_cta_clicked", { placement: "pricing", locale, path_section: "pricing", promo_id: promo.promoId ?? "" });
      }}
    >
      {children}
    </a>
  );
}
