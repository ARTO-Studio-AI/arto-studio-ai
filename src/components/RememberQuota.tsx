"use client";

import { useEffect } from "react";
import { QUOTA_STORAGE_KEY, serializeQuota } from "@/lib/daily-limit";

/* Guarda en el navegador cuantos prompts lleva hoy un visitante sin cuenta, para que el catalogo en
 * cache pinte «Te quedan N de 3» sin llamar al servidor. */
export default function RememberQuota({ used }: { used: number }) {
  useEffect(() => {
    try {
      localStorage.setItem(QUOTA_STORAGE_KEY, serializeQuota(used));
    } catch {
      /* sin localStorage el catalogo muestra 3 de 3 */
    }
  }, [used]);
  return null;
}
