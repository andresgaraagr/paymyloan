/** Prisma Decimal llega como string. null, "" o NaN → null. 0 es un monto real. */
export function moneyNumber(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : null;
}

export const EMPTY = "—";

export function formatMoney(v: unknown, digits = 2): string {
  const n = moneyNumber(v);
  if (n == null) return EMPTY;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatIsoDate(iso: string | null | undefined, lang: string): string {
  if (!iso) return EMPTY;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return EMPTY;
  return d.toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
