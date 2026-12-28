import { NextResponse } from "next/server";
import { isAdminEmailAsync } from "@/lib/auth";
import type { ViewerData } from "@/lib/viewer";
import { getSubject, getUsed, isUnlimitedTier } from "@/lib/prompt-limit";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/* Estado personal del catalogo (28 dic 2026). El listado sale de la cache igual para todos; el
 * navegador pide esto solo si trae cookie de sesion. Un visitante sin cuenta nunca llega aqui.
 * Es informacion para pintar: el tope y los prompts Pro los sigue decidiendo el servidor en la ficha. */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const sb = await createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return NextResponse.json({ viewer: null }, { headers });

    const { data: profile } = await sb.from("profiles").select("tier").eq("id", user.id).maybeSingle();
    const tier = (profile?.tier as string | null | undefined) ?? "free";
    const isAdmin = await isAdminEmailAsync(user.email);
    const viewer: ViewerData = {
      id: user.id,
      email: user.email ?? null,
      isAdmin,
      unlimited: isUnlimitedTier(tier) || isAdmin,
      // Mismo criterio que antes: el contador sale para todo plan con tope, aunque sea admin.
      used: isUnlimitedTier(tier)
        ? null
        : await getUsed(getSubject({ userId: user.id })),
    };
    return NextResponse.json({ viewer }, { headers });
  } catch (error) {
    console.error("[me] sin estado personal:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
