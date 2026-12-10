/** Matemáticas de la oferta v1.4. null = el dato no vino; 0 = cero. */

export type Pct = 70 | 80 | 90 | 100 | "custom";

export function parseMoney(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function fundedAmount(base: number | null, pct: Pct, customRaw: string): number | null {
  if (pct === "custom") return parseMoney(customRaw);
  if (base == null) return null;
  return Math.round(base * (pct / 100));
}

export function fullRequestedSplit(purchase: number | null, rehab: number | null, requested: number | null) {
  if (purchase == null && requested == null) return { purchase: null as number | null, rehab: null as number | null };
  const rehabBudget = rehab ?? 0;
  const price = purchase ?? 0;
  const ask = requested ?? price + rehabBudget;
  const purchaseFunded = Math.min(price, ask);
  const rehabFunded = Math.min(rehabBudget, Math.max(0, ask - purchaseFunded));
  return { purchase: purchaseFunded, rehab: rehabFunded };
}

export function lenderReturn(opts: {
  purchaseFunded: number | null;
  rehabFunded: number | null;
  ratePct: number | null;
  pointsPct: number | null;
  termMonths: number | null;
  purchasePrice: number | null;
  closingBudget: number | null;
}) {
  const principal =
    opts.purchaseFunded != null && opts.rehabFunded != null ? opts.purchaseFunded + opts.rehabFunded : null;
  const rate = opts.ratePct;
  const term = opts.termMonths;
  const interest =
    principal != null && rate != null && term != null && term > 0 ? principal * (rate / 100) * (term / 12) : null;
  const points =
    principal != null && opts.pointsPct != null ? principal * (opts.pointsPct / 100) : null;
  const earns = interest != null && points != null ? interest + points : null;
  const payment = principal != null && rate != null ? (principal * (rate / 100)) / 12 : null;
  const down =
    opts.purchasePrice != null && opts.purchaseFunded != null ? Math.max(0, opts.purchasePrice - opts.purchaseFunded) : null;
  const cash = down != null && points != null ? down + points + (opts.closingBudget ?? 0) : null;
  const cashComplete = opts.closingBudget != null;
  return { principal, interest, points, earns, payment, down, cash, cashComplete };
}

export function usd(n: number | null, empty = "—"): string {
  if (n == null || !Number.isFinite(n)) return empty;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Math.round(n));
}
