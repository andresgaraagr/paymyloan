// Validacion de formularios con mensajes del diccionario (t.validation).
// Las reglas devuelven una clave (y parametros) en vez de texto, asi el mensaje
// sale en el idioma del usuario y los formularios usan noValidate sin perder nada.

export type ValidationKey =
  | "required"
  | "email"
  | "phone"
  | "ein"
  | "state"
  | "minLength"
  | "password"
  | "passwordMatch"
  | "code"
  | "number"
  | "positive"
  | "nonNegative"
  | "range"
  | "minDate"
  | "select";

export type ValidationError = { key: ValidationKey; params?: Record<string, string | number> };
export type Rule = (value: string) => ValidationError | null;

const err = (key: ValidationKey, params?: ValidationError["params"]): ValidationError => ({ key, params });
const blank = (v: string) => v.trim() === "";

// Las reglas de formato no exigen el campo: un valor vacio pasa (para eso esta `required`).
export const rules = {
  required: (v: string) => (blank(v) ? err("required") : null),
  select: (v: string) => (blank(v) ? err("select") : null),
  email: (v: string) => (blank(v) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : err("email")),
  // El back exige exactamente 10 digitos (sin espacios, guiones ni +).
  phone: (v: string) => (blank(v) || /^\d{10}$/.test(v.trim()) ? null : err("phone")),
  ein: (v: string) => (blank(v) || /^\d{2}-\d{7}$/.test(v.trim()) ? null : err("ein")),
  state: (v: string) => (blank(v) || /^[A-Za-z]{2}$/.test(v.trim()) ? null : err("state")),
  minLength: (n: number): Rule => (v) => (blank(v) || v.trim().length >= n ? null : err("minLength", { n })),
  // Mismas reglas que /auth/register y el cambio de contraseña: 8-72, 1 mayuscula, 1 numero.
  password: (v: string) =>
    !v || (v.length >= 8 && v.length <= 72 && /[A-Z]/.test(v) && /\d/.test(v)) ? null : err("password"),
  matches: (other: string): Rule => (v) => (v === other ? null : err("passwordMatch")),
  // TOTP de 6 digitos o recovery code (alfanumerico, con o sin guion).
  code: (v: string) => (blank(v) || /^\d{6}$/.test(v.trim()) || /^[A-Za-z0-9-]{8,}$/.test(v.trim()) ? null : err("code")),
  number: (v: string) => (blank(v) || Number.isFinite(Number(v)) ? null : err("number")),
  positive: (v: string) => (blank(v) || Number(v) > 0 ? null : err("positive")),
  nonNegative: (v: string) => (blank(v) || Number(v) >= 0 ? null : err("nonNegative")),
  // Fecha (YYYY-MM-DD) no anterior a `min`.
  minDate: (min: string): Rule => (v) => (blank(v) || !min || v >= min ? null : err("minDate", { min })),
  range: (min: number, max: number): Rule => (v) =>
    blank(v) || (Number(v) >= min && Number(v) <= max) ? null : err("range", { min, max }),
};

// Aplica las reglas en orden y se queda con el primer error de cada campo.
export function validate<F extends string>(
  values: Partial<Record<F, string>>,
  schema: Partial<Record<F, Rule[]>>,
): Partial<Record<F, ValidationError>> {
  const out: Partial<Record<F, ValidationError>> = {};
  for (const field of Object.keys(schema) as F[]) {
    for (const rule of schema[field] ?? []) {
      const e = rule(values[field] ?? "");
      if (e) {
        out[field] = e;
        break;
      }
    }
  }
  return out;
}

export const hasErrors = (errors: object) => Object.values(errors).some(Boolean);

// Texto del diccionario para un error: reemplaza {n}, {min}, {max}.
export function validationMessage(dict: Record<ValidationKey, string>, e: ValidationError | null | undefined) {
  if (!e) return null;
  let text = dict[e.key];
  for (const [k, v] of Object.entries(e.params ?? {})) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
