// Estado del checklist "get fired" del panel del borrower.
// Solo el trato y la entidad tienen datos reales; banco y credito no tienen endpoint
// y no cuentan. Una llamada fallida (null) deja el item pendiente.

export const CHECKLIST_TOTAL = 2;

export interface Checklist {
  deal: boolean;
  entity: boolean;
  done: number;
  total: number;
  allDone: boolean;
}

const listOf = (data: unknown): unknown[] =>
  Array.isArray(data) ? data : Array.isArray((data as { items?: unknown })?.items) ? (data as { items: unknown[] }).items : [];

// loanRequests: `data` de GET /api/borrowers/me/loan-requests (o null si fallo).
// Cuenta una solicitud ya enviada (cualquier status menos DRAFT: un borrador no es un trato publicado).
// verification: `data` de GET /api/borrowers/me/verification (null si no hay o si fallo).
// Cuenta una entidad enviada (PENDING o APPROVED); una REJECTED sigue pendiente.
export function computeChecklist(loanRequests: unknown, verification: unknown): Checklist {
  const deal = listOf(loanRequests).some(
    (r) => !!r && typeof r === "object" && (r as { status?: unknown }).status !== "DRAFT",
  );
  const entity =
    !!verification && typeof verification === "object" && (verification as { status?: unknown }).status !== "REJECTED";
  const done = (deal ? 1 : 0) + (entity ? 1 : 0);
  return { deal, entity, done, total: CHECKLIST_TOTAL, allDone: done === CHECKLIST_TOTAL };
}
