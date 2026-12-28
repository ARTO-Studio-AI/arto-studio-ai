import { NextResponse } from "next/server";
import { catalogRows } from "@/lib/catalog-search-server";

/* Indice del catalogo para buscar en el navegador (28 dic 2026): las columnas de las tarjetas de los
 * prompts publicados, nunca su texto. Sale de la cache y se renueva cada hora. Se genera en la primera
 * visita, no en el build, para que el build no necesite la base; por eso la version va como parametro.
 * Si cambia la forma de las filas, sube la version aqui y en catalog-index-client.ts. */
export const dynamic = "force-static";
export const revalidate = 3600;
export const maxDuration = 15;

export function generateStaticParams() {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<{ version: string }> }) {
  if ((await params).version !== "v1") return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(await catalogRows());
}
