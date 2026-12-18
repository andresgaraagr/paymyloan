// Costos por estrategia de salida, con las fórmulas y supuestos de Owner (app/components/CashOfferWidget.tsx).
// ponytail: supuestos fijos; hacerlos editables si el Borrower pide ajustarlos.
export const ASSUMPTIONS = {
  realtorFeePercent: 6,
  taxPercentOfArv: 2, // anual
  insurancePercentOfArv: 0.5, // anual
  adminFeeMonthly: 150,
  maintenanceMonthly: 100,
  ownerDownPayment: 10_000,
  ownerRatePercent: 12,
  ownerTermYears: 30,
  servicingFeeMonthly: 39,
};

export type ExitRow =
  | "sale" | "purchase" | "rehab" | "realtor" | "netProfit"
  | "rent" | "taxes" | "insurance" | "admin" | "maintenance" | "netMonthly" | "netAnnual"
  | "downPayment" | "principalInterest" | "servicing" | "buyerPayment" | "totalYield";

export type ExitCosts =
  | { missing: "pending" | "arv" | "rent" }
  | { missing?: undefined; rows: [ExitRow, number][]; totals: [ExitRow, number][] };

// strategy = índice de sd.financials.exits: venta, BRRRR, renta, financiamiento de dueño.
export function exitCosts(strategy: number, { arv, purchase, rehab, rent }: { arv: number; purchase: number; rehab: number; rent: number }): ExitCosts {
  const a = ASSUMPTIONS;
  if (strategy === 1) return { missing: "pending" }; // BRRRR: sin fórmula definida todavía
  if (arv <= 0) return { missing: "arv" };

  const taxes = (arv * a.taxPercentOfArv) / 100 / 12;
  const insurance = (arv * a.insurancePercentOfArv) / 100 / 12;

  if (strategy === 0) {
    // A diferencia de Owner (el dueño ya tiene la casa), el Borrower también paga la compra.
    const realtor = (arv * a.realtorFeePercent) / 100;
    return {
      rows: [["sale", arv], ["purchase", -purchase], ["rehab", -rehab], ["realtor", -realtor]],
      totals: [["netProfit", arv - purchase - rehab - realtor]],
    };
  }

  if (strategy === 2) {
    if (rent <= 0) return { missing: "rent" };
    const net = rent - taxes - insurance - a.adminFeeMonthly - a.maintenanceMonthly;
    return {
      rows: [["rent", rent], ["taxes", -taxes], ["insurance", -insurance], ["admin", -a.adminFeeMonthly], ["maintenance", -a.maintenanceMonthly]],
      totals: [["netMonthly", net], ["netAnnual", net * 12]],
    };
  }

  const loan = Math.max(0, arv - a.ownerDownPayment);
  const r = a.ownerRatePercent / 100 / 12;
  const n = a.ownerTermYears * 12;
  const pi = (loan * r) / (1 - (1 + r) ** -n);
  return {
    rows: [["downPayment", a.ownerDownPayment], ["principalInterest", pi], ["taxes", taxes], ["insurance", insurance], ["servicing", a.servicingFeeMonthly]],
    totals: [["buyerPayment", pi + taxes + insurance + a.servicingFeeMonthly], ["totalYield", a.ownerDownPayment + pi * n]],
  };
}
