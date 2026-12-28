import { buildIndex, type CatalogIndex, type CatalogRow } from "./catalog-search";

/* Indice de la busqueda en el navegador. Se baja una vez por visita y se queda en memoria. */
let loading: Promise<CatalogIndex> | null = null;

export function loadCatalogIndex(): Promise<CatalogIndex> {
  loading ??= fetch("/api/catalogo/v1")
    .then(async (res) => {
      if (!res.ok) throw new Error(`indice ${res.status}`);
      return buildIndex((await res.json()) as CatalogRow[]);
    })
    .catch((error) => {
      loading = null; // el siguiente intento vuelve a pedirlo
      throw error;
    });
  return loading;
}
