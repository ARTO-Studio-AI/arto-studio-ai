import { serializeJsonLd, type JsonLdNode } from "@/lib/json-ld";

/** Datos estructurados de la pagina, en un solo bloque @graph. */
export default function JsonLd({ nodes }: { nodes: readonly JsonLdNode[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(nodes) }} />;
}
