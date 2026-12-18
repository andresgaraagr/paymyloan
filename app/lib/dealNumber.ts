// Numero de trato corto para mostrarle al lender en lugar del UUID completo.
// PROVISIONAL: el back todavia no expone un numero de trato real (solo tiene contractNumber,
// que existe hasta que hay contrato). Cuando el back lo mande, usar ese campo y borrar esto.
// Los ids de LoanRequest son UUIDv7: los primeros caracteres son la marca de tiempo y se repiten
// entre tratos creados casi al mismo tiempo, asi que tomamos los ultimos 8 (parte aleatoria).
export function formatDealNumber(id: string | null | undefined): string {
  const hex = (id ?? "").replace(/-/g, "");
  if (!hex) return "";
  return hex.slice(-8).toUpperCase();
}
