import en from "@/content/en";
import type { Copy } from "@/content/copy";
import { apiErrorMessage, type ApiErrorKey } from "./apiErrors";

// Diccionario vigente, para textos que se arman fuera del render (efectos, .catch, callbacks).
// SiteShell lo actualiza en cada render: el idioma es el actual al momento de mostrar el error,
// y los efectos no necesitan `t` en sus dependencias (no se vuelven a pedir datos al cambiar `t`).
let current: Copy = en;

export function setLiveCopy(t: Copy) {
  current = t;
}

export function liveCopy(): Copy {
  return current;
}

// Igual que apiErrorMessage(t.apiErrors, err, overrides), pero con el diccionario vigente.
// `pick` elige los textos propios de la pantalla (p. ej. `(t) => ({ generic: t.forms.preferences.loadError })`).
export function apiErrorText(err: unknown, pick?: (t: Copy) => Partial<Record<ApiErrorKey, string>>) {
  return apiErrorMessage(current.apiErrors, err, pick ? pick(current) : {});
}
