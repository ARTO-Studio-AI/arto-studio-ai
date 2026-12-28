import { isCatalogListing } from "./catalog-views";

/* El listado sin filtros (/es/prompts) se abre con carga completa despues de haber visto una vista
 * filtrada (28 dic 2026).
 *
 * Las vistas del catalogo salen de la cache sin la consulta en el HTML, y el router de Next 16.2
 * guarda /prompts?category=x como si fuera /prompts. Desde ahi, "Limpiar filtros" o la liga del
 * menu no hacian nada: el router creia que ya estaba en esa pagina. Con carga completa la pagina
 * sale de la cache del CDN y el router empieza limpio. */

let installed = false;

/** true si este clic abre el listado sin filtros en la misma pestana. */
export function opensPlainListing(
  event: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">,
  link: Pick<HTMLAnchorElement, "href" | "target">,
  origin: string,
): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (link.target && link.target !== "_self") return false;
  const url = new URL(link.href, origin);
  return url.origin === origin && !url.search && !url.hash && isCatalogListing(url.pathname);
}

/** Se llama al mostrar una vista con filtros. Dura hasta la siguiente carga completa. */
export function keepPlainListingReachable(): void {
  if (installed) return;
  installed = true;
  window.addEventListener(
    "click",
    (event) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      // El Link de Next no ve el clic y el navegador sigue la liga como siempre.
      if (link && opensPlainListing(event, link, window.location.origin)) event.stopPropagation();
    },
    true,
  );
}
