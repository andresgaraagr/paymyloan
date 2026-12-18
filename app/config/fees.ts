/**
 * Tarifas de producto leídas en build time desde NEXT_PUBLIC_*.
 * Next solo incrusta estas variables si se leen como `process.env.NOMBRE`
 * (acceso estático). El default es el del handoff cuando la variable no está.
 *
 * No definen el texto legal: las pantallas interpolan estos valores en
 * las cadenas de content/ ({extFeePercent}, {platformFee}, etc.).
 */

function nonNegative(raw: string | undefined, fallback: number): number {
  if (raw == null || raw.trim() === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const fees = {
  /** Porcentaje de la tarifa de extensión sobre el saldo. Default 1. */
  extensionFeePercent: nonNegative(process.env.NEXT_PUBLIC_EXTENSION_FEE_PERCENT, 1),
  /** Tarifa de plataforma, una vez por par borrower–lender. Default 999. */
  platformFeeDollars: nonNegative(process.env.NEXT_PUBLIC_PLATFORM_FEE_DOLLARS, 999),
  /** Plan Starter del borrower hasta el primer pitch. Default 1. */
  starterMonthlyDollars: nonNegative(process.env.NEXT_PUBLIC_STARTER_MONTHLY_DOLLARS, 1),
  /** Plan por préstamo. Default 10. El catálogo aún no tiene endpoint. */
  perLoanMonthlyDollars: nonNegative(process.env.NEXT_PUBLIC_PER_LOAN_MONTHLY_DOLLARS, 10),
  /** Procesamiento de un draw. Default 175 (texto actual de Términos). */
  drawFeeDollars: nonNegative(process.env.NEXT_PUBLIC_DRAW_FEE_DOLLARS, 175),
  /** Reporte de perfil del borrower, si el API de precio no responde. Default 99. */
  borrowerReportFeeDollars: nonNegative(process.env.NEXT_PUBLIC_BORROWER_REPORT_FEE_DOLLARS, 99),
};

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Montos de la tarifa de extensión: saldo × porcentaje. null si no hay saldo. */
export function extensionFeeAmount(balance: number | null | undefined): number | null {
  if (balance == null || !Number.isFinite(balance)) return null;
  return Math.round(balance * (fees.extensionFeePercent / 100) * 100) / 100;
}

export const feeTokens = {
  extFeePercent: String(fees.extensionFeePercent),
  platformFee: formatUsd(fees.platformFeeDollars),
  starterMonthly: formatUsd(fees.starterMonthlyDollars),
  perLoanMonthly: formatUsd(fees.perLoanMonthlyDollars),
  drawFee: formatUsd(fees.drawFeeDollars),
  reportFeeFallback: formatUsd(fees.borrowerReportFeeDollars),
};
