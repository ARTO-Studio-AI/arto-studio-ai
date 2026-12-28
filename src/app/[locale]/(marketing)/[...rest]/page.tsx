import { notFound } from "next/navigation";

/* Cualquier ruta con idioma que no existe (/es/lo-que-sea) cae aqui y sale como 404 en su idioma. */
export default function UnknownPage(): never {
  notFound();
}
