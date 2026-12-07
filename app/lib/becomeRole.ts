import { api, ApiError } from "./apiFetch";
import { API_ROUTES } from "./endpoints";

// Autoservicio de rol dual (D-P7-1): un LENDER agrega BORROWER o al reves.
// Logica pura (visibilidad, validacion, mapeo de errores) + la llamada al back.

export type SelfRole = "LENDER" | "BORROWER";

export const ROLE_FIELDS = {
  BORROWER: ["addressLine1", "city", "state", "postalCode"],
  LENDER: ["companyName", "ein", "contactPhone", "addressLine1", "addressLine2", "city", "state", "postalCode"],
} as const;
export type RoleField = (typeof ROLE_FIELDS)[SelfRole][number];
export const OPTIONAL_FIELDS: readonly RoleField[] = ["contactPhone", "addressLine2"];

// Rol que se puede agregar, o null si no aplica. Solo cuentas con exactamente un rol,
// LENDER o BORROWER, y solo desde el panel de ese mismo rol (duales, ADMIN, BOOKKEEPER,
// INSURANCE_COMPANY o combinaciones raras: nada).
export function roleToAdd(roles: string[], panelRole: string | undefined): SelfRole | null {
  const unique = Array.from(new Set(roles));
  if (unique.length !== 1 || unique[0] !== panelRole) return null;
  if (panelRole === "LENDER") return "BORROWER";
  if (panelRole === "BORROWER") return "LENDER";
  return null;
}

export type FieldError = "required" | "ein" | "state" | "phone";

// Mismas reglas que documenta el back (API_REFERENCE: become-* y POST .../companies).
export function validateRoleForm(target: SelfRole, values: Partial<Record<RoleField, string>>) {
  const errors: Partial<Record<RoleField, FieldError>> = {};
  for (const k of ROLE_FIELDS[target]) {
    const v = (values[k] ?? "").trim();
    if (!v) {
      if (!OPTIONAL_FIELDS.includes(k)) errors[k] = "required";
      continue;
    }
    if (k === "ein" && !/^\d{2}-\d{7}$/.test(v)) errors[k] = "ein";
    if (k === "state" && !/^[A-Za-z]{2}$/.test(v)) errors[k] = "state";
    if (k === "contactPhone" && !/^\d{10}$/.test(v)) errors[k] = "phone";
  }
  return errors;
}

// Body para el back: recorta, estado en mayusculas, opcionales vacios fuera.
export function buildRoleBody(target: SelfRole, values: Partial<Record<RoleField, string>>) {
  const body: Record<string, string> = {};
  for (const k of ROLE_FIELDS[target]) {
    const v = (values[k] ?? "").trim();
    if (v) body[k] = k === "state" ? v.toUpperCase() : v;
  }
  return body;
}

export type BecomeFailure =
  | { kind: "needs2fa" }
  | { kind: "already" } // el perfil ya existia: se trata como exito tras refrescar /auth/me
  | { kind: "einTaken" }
  | { kind: "error" }; // el texto lo pone la UI desde t.apiErrors (nunca el mensaje crudo del back)

export function classifyBecomeError(err: unknown): BecomeFailure {
  if (err instanceof ApiError) {
    if (err.code === "TWO_FACTOR_REQUIRED") return { kind: "needs2fa" };
    if (err.code === "BORROWER_PROFILE_ALREADY_EXISTS" || err.code === "LENDER_PROFILE_ALREADY_EXISTS") return { kind: "already" };
    if (err.code === "EIN_TAKEN") return { kind: "einTaken" };
    return { kind: "error" };
  }
  return { kind: "error" };
}

// POST become-borrower / become-lender. El back devuelve un accessToken nuevo con los roles
// actualizados (el refreshToken no cambia): se guarda para que las llamadas siguientes lo usen.
export async function becomeRole(target: SelfRole, body: Record<string, string>) {
  const url = target === "BORROWER" ? API_ROUTES.lenders.meBecomeBorrower : API_ROUTES.borrowers.meBecomeLender;
  const data = await api<{ accessToken?: string }>(url, { method: "POST", body: JSON.stringify(body) });
  if (data?.accessToken) localStorage.setItem("accessToken", data.accessToken);
}
