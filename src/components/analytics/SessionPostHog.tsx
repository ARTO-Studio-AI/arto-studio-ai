import PostHogProvider from "@/components/analytics/PostHogProvider";
import { createClient } from "@/lib/supabase/server";

/* PostHog con el id de la sesion, para las paginas fuera de [locale] (/admin, /studio, /welcome).
 * Solo el id: el email nunca sale hacia PostHog. Sin env de Supabase (build de CI) va como anonimo.
 * Lee cookies: no usarlo en una pagina que deba salir de la cache. */
export default async function SessionPostHog() {
  let userId: string | null = null;
  try {
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }
  return <PostHogProvider userId={userId} />;
}
