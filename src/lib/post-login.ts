import { isLocale } from "@/i18n/config";

/* Destino por defecto despues de iniciar sesion (D28, 30 nov 2026).
 *
 * Victor aprobo («4. ok») que, sin un `next` valido, la persona llegue a /inicio
 * («Que hay nuevo esta semana») en su idioma. Antes llegaba a la home del idioma.
 * Esto solo decide el destino POR DEFECTO: un `next` valido (safeNextPath, H-46)
 * gana siempre y la validacion no cambia. Lo usan /auth/callback y /login (cuando
 * ya hay sesion). Sin idioma conocido devuelve /inicio sin prefijo y el proxy
 * elige el idioma (NEXT_LOCALE, Accept-Language, en). */
export const POST_LOGIN_PATH = "/inicio";

export function defaultAfterLogin(locale: unknown): string {
  return isLocale(locale) ? `/${locale}${POST_LOGIN_PATH}` : POST_LOGIN_PATH;
}
