"use client";

import { useEffect } from "react";
import { identifyUser, initAnalytics } from "@/lib/analytics";
import { CONSENT_CHANGED_EVENT } from "@/lib/consent";

/* Monta PostHog una vez por carga y enlaza la sesion con el usuario de Supabase.
 * Cada layout pasa userId (solo el id, nunca el email); con null se resetea la identidad al
 * cerrar sesion y con undefined (aun no se sabe quien es) no se toca. Sin key, con doNotTrack o
 * sin consentimiento de analitica (H-48), el wrapper no hace nada y este componente
 * tampoco. Si la persona acepta en el aviso de cookies, se vuelve a intentar. */

export default function PostHogProvider({ userId }: { userId?: string | null }) {
  useEffect(() => {
    const run = () => {
      if (userId !== undefined) identifyUser(userId);
    };
    void initAnalytics();
    run();
    window.addEventListener(CONSENT_CHANGED_EVENT, run);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, run);
  }, [userId]);
  return null;
}
