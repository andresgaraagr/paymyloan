import { ApiError } from "./apiFetch";

// Mensaje del diccionario (t.apiErrors) para un error del back o de red.
// Nunca se muestra el `message` crudo del back: viene en un solo idioma.

export const API_ERROR_CODES = [
  "VALIDATION_ERROR",
  "INVALID_JSON",
  "INVALID_FORM_DATA",
  "FILE_TOO_LARGE",
  "UNSUPPORTED_FILE_TYPE",
  "STORAGE_ERROR",
  "INVALID_CREDENTIALS",
  "INVALID_2FA_CODE",
  "INVALID_TOKEN",
  "UNAUTHENTICATED",
  "ACCOUNT_INACTIVE",
  "FORBIDDEN",
  "TWO_FACTOR_REQUIRED",
  "TWO_FACTOR_ALREADY_ENABLED",
  "PASSWORD_CHANGE_REQUIRED",
  "RATE_LIMITED",
  "EMAIL_TAKEN",
  "EIN_TAKEN",
  "LENDER_PROFILE_ALREADY_EXISTS",
  "BORROWER_PROFILE_ALREADY_EXISTS",
  "LENDER_COMPANY_REQUIRED",
  "NO_LENDER_COMPANY",
  "LENDER_HAS_ACTIVE_CONTRACTS",
  "SELF_LENDING_NOT_ALLOWED",
  "LOAN_REQUEST_ALREADY_MATCHED",
  "LOAN_REQUEST_NOT_DRAFT",
  "LOAN_REQUEST_NOT_PUBLISHED",
  "QUOTE_NOT_SUBMITTED",
  "AWAITING_LENDER_REPLY",
  "VERIFICATION_PENDING",
  "VERIFICATION_ALREADY_APPROVED",
  "SUBSCRIPTION_REQUIRED",
  "DOCUMENTS_NOT_AUTHORIZED",
  "CONTRACT_NOT_ACTIVATABLE",
  "CONTRACT_ALREADY_ACTIVE",
  "USER_NOT_FOUND",
  "LENDER_NOT_FOUND",
  "LENDER_COMPANY_NOT_FOUND",
  "BORROWER_NOT_FOUND",
  "NOT_FOUND",
  "INTERNAL_ERROR",
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiErrorKey = ApiErrorCode | "status401" | "status403" | "status404" | "status409" | "status429" | "status500" | "network" | "generic";

const isKnownCode = (c: string): c is ApiErrorCode => (API_ERROR_CODES as readonly string[]).includes(c);

// Clave del diccionario: primero el `code` del back, luego el status HTTP, luego red, luego generico.
export function apiErrorKey(err: unknown): ApiErrorKey {
  if (err instanceof ApiError) {
    if (isKnownCode(err.code)) return err.code;
    if (err.status === 401) return "status401";
    if (err.status === 403) return "status403";
    if (err.status === 404) return "status404";
    if (err.status === 409) return "status409";
    if (err.status === 429) return "status429";
    if (err.status >= 500) return "status500";
    return "generic";
  }
  // fetch rechaza con TypeError cuando no hay red / CORS / servidor caido.
  if (err instanceof TypeError) return "network";
  return "generic";
}

/** Texto traducido y, si el back lo mandó, el código y el mensaje en inglés. */
export function apiErrorDetail(dict: Record<ApiErrorKey, string>, err: unknown): string {
  const translated = apiErrorMessage(dict, err);
  if (err instanceof ApiError) {
    const code = err.code && err.code !== "UNKNOWN" ? err.code : "";
    const msg = err.message.trim();
    const detail = [code, msg].filter(Boolean).join(": ");
    return detail ? `${translated} (${detail})` : translated;
  }
  return translated;
}

// Texto final. `overrides` permite que una pantalla use un texto propio para un codigo.
export function apiErrorMessage(
  dict: Record<ApiErrorKey, string>,
  err: unknown,
  overrides: Partial<Record<ApiErrorKey, string>> = {},
) {
  const key = apiErrorKey(err);
  if (overrides[key]) return overrides[key];
  // Sin codigo conocido: el texto propio de la pantalla (ya del diccionario) gana al generico.
  if (key === "generic" && err instanceof ScreenApiError && err.fallback) return err.fallback;
  return dict[key] ?? dict.generic;
}

// ApiError con el texto de respaldo de la pantalla (ya traducido). El `message` sigue siendo el del back,
// solo para depurar: nunca se muestra.
export class ScreenApiError extends ApiError {
  constructor(status: number, code: string, message: string, public fallback?: string) {
    super(status, code, message);
  }
}

// Para respuestas ya parseadas (`json`) que traen `{ success: false, error: { code, message } }`.
// Reemplaza `throw new Error(json.error?.message || fallback)`.
export function apiErrorFromBody(body: unknown, status = 0, fallback?: string) {
  const error = (body as { error?: { code?: string; message?: string } } | null)?.error;
  return new ScreenApiError(status, error?.code || "UNKNOWN", error?.message || "", fallback);
}

// Para pantallas que usan fetch directo: convierte una respuesta fallida en ApiError.
export async function throwIfNotOk(res: Response) {
  if (res.ok) return res;
  const json = await res.clone().json().catch(() => null);
  throw new ApiError(res.status, json?.error?.code || "UNKNOWN", json?.error?.message || res.statusText);
}
