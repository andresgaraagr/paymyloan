// Modelo del Deal Analyzer de 5 pasos (handoff UI-02 v1.4). Funciones puras:
// estado del borrador, cálculos del deck y mapeo al POST /api/borrowers/me/loan-requests.
// "" = no informado (blank = not supplied); 0 explícito = cero, como pide el handoff.

export type DealStatus = "contract" | "waiting" | "offer" | "owned" | "other";
export type ExitPlan = "flip" | "rent" | "slow";
export type Coverage = "" | "purchase" | "rehab" | "all" | "custom";
export type FundingMode = "" | "closing" | "draws";
export type ProjectType = "FIX_AND_FLIP" | "RENTAL" | "SLOW_FLIP";

export const STATUSES: DealStatus[] = ["contract", "waiting", "offer", "owned", "other"];
export const PLANS: ExitPlan[] = ["flip", "rent", "slow"];
// El plan de salida reemplaza al antiguo selector de tipo de préstamo: es el `projectType` que exige la API.
export const PLAN_TO_PROJECT: Record<ExitPlan, ProjectType> = { flip: "FIX_AND_FLIP", rent: "RENTAL", slow: "SLOW_FLIP" };

// Orden = dealAnalyzer.property.propTypes. Valores del enum PropertyType del back.
export const PROP_TYPE_ENUM = ["SINGLE_FAMILY", "MULTI_FAMILY", "CONDO", "TOWNHOUSE", "COMMERCIAL", "LAND", "OTHER"] as const;
export type PropTypeEnum = (typeof PROP_TYPE_ENUM)[number];

/** `suggested` = listado de GET /api/borrowers/me/property-comps; `manual` = lo cargó el usuario. */
export type CompSource = "suggested" | "manual";
export type ListingStatus = "" | "Active" | "Inactive";

/** Tope de `saleComps` en POST /api/borrowers/me/loan-requests. */
export const MAX_SELECTED_COMPS = 10;

export type Comp = {
  id: string;
  source: CompSource;
  address: string;
  beds: string;
  baths: string;
  sqft: string;
  miles: string;
  dom: string;
  soldDate: string; // YYYY-MM-DD o "". Solo el Pitch Deck: el back no tiene fecha de venta.
  listedDate: string;
  removedDate: string;
  status: string;
  /** Id de RentCast, si el listado lo trajo. Los manuales no lo tienen. */
  externalId?: string;
  price: string;
  use: boolean;
};

/** Cuerpo de cada item de `saleComps` (saleCompSchema del back). */
export type SaleCompInput = {
  id?: string;
  formattedAddress: string;
  price: number;
  squareFootage?: number;
  bedrooms?: number;
  bathrooms?: number;
  distance?: number;
  status?: string;
  listedDate?: string;
  removedDate?: string;
  daysOnMarket?: number;
  manual: boolean;
};

export type Photo = { id: string; name: string; url: string; size: number; blob: Blob };

export type DealDraft = {
  address: string;
  city: string;
  state: string;
  zip: string;
  status: DealStatus | "";
  plan: ExitPlan | "";
  beds: string;
  baths: string;
  sqft: string;
  yearBuilt: string;
  lotSize: string;
  propertyType: number | null; // índice de PROP_TYPE_ENUM; null = sin definir
  comps: Comp[];
  purchase: string;
  rehab: string;
  sale: string;
  rent: string; // renta mensual estimada (solo cálculo de la estrategia de salida, no se envía)
  loan: string; // derivado: compra + remodelación (ver loanFromParts)
  rate: string;
  points: string;
  months: string;
  coverage: Coverage;
  mode: FundingMode;
  fundPurchase: string;
  fundRehab: string;
  fundOther: string;
  initialRelease: string;
  closingCosts: string;
  holdingMonthly: string;
  sellingPct: string;
  market: string;
  bio: string;
  strategies: { flip: boolean; brrrr: boolean; refi: boolean };
};

export const emptyDraft = (): DealDraft => ({
  address: "",
  city: "",
  state: "",
  zip: "",
  status: "",
  plan: "",
  beds: "",
  baths: "",
  sqft: "",
  yearBuilt: "",
  lotSize: "",
  propertyType: null,
  comps: [],
  purchase: "",
  rehab: "",
  sale: "",
  rent: "",
  loan: "",
  rate: "",
  points: "",
  months: "",
  coverage: "",
  mode: "",
  fundPurchase: "",
  fundRehab: "",
  fundOther: "",
  initialRelease: "",
  closingCosts: "",
  holdingMonthly: "",
  sellingPct: "",
  market: "",
  bio: "",
  strategies: { flip: false, brrrr: false, refi: false },
});

/** "" → null; "$1,250.50" → 1250.5; texto inválido → NaN (para marcar error). */
export function num(v: string): number | null {
  const s = v.replace(/[$,\s]/g, "");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}
export const known = (n: number | null): n is number => n !== null && !Number.isNaN(n);

const ACRE_SQFT = 43560;
/** Tamaño del lote a pies² enteros (la API guarda `lotSize` Int). Acepta "6000", "6,000 sq ft" o "0.18 acre". */
export function lotSizeToSqft(v: string): number | null {
  const s = v.trim().toLowerCase();
  if (!s) return null;
  const m = s.replace(/,/g, "").match(/^(\d+(?:\.\d+)?)\s*(ac|acre|acres|acre\(s\)|sq\s*ft|sqft|ft2|pies2|pies²)?\.?$/);
  if (!m) return NaN;
  const n = Number(m[1]);
  return Math.round(m[2]?.startsWith("ac") ? n * ACRE_SQFT : n);
}

/** Precio de compra. Vacío o inválido → null. 0 no se usa: el back exige un número mayor que 0. */
export function purchaseAmount(d: Pick<DealDraft, "purchase">): number | null {
  const p = num(d.purchase);
  return known(p) && p > 0 ? p : null;
}

/** Monto solicitado = compra + remodelación (remodelación en blanco cuenta 0). Vacío si falta una compra mayor que 0. */
export function loanFromParts(d: Pick<DealDraft, "purchase" | "rehab">): string {
  const purchase = purchaseAmount(d);
  if (purchase === null) return "";
  const r = num(d.rehab);
  return String(purchase + (known(r) ? r : 0));
}

export function compPricePerSqft(c: Comp): number | null {
  const p = num(c.price), s = num(c.sqft);
  return known(p) && known(s) && s > 0 ? p / s : null;
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export function selectedCompsMedian(comps: Comp[]): number | null {
  return median(comps.filter((c) => c.use).map((c) => num(c.price)).filter(known));
}

const clip = (v: string, max: number) => {
  const s = v.trim();
  return s ? s.slice(0, max) : "";
};
const nonNeg = (v: string) => {
  const n = num(v);
  return known(n) && n >= 0 ? n : undefined;
};
const nonNegInt = (v: string) => {
  const n = nonNeg(v);
  return n !== undefined && Number.isInteger(n) ? n : undefined;
};

/** Se puede marcar y enviar solo con dirección y un precio mayor que 0. */
export function compCanSend(c: Pick<Comp, "address" | "price">): boolean {
  const price = num(c.price);
  return c.address.trim().length > 0 && known(price) && price > 0;
}

/** Fila del analyzer → item de `saleComps`. Omite números vacíos o inválidos; recorta textos. */
export function saleCompFromRow(c: Comp): SaleCompInput | null {
  const formattedAddress = clip(c.address, 300);
  const price = num(c.price);
  if (!formattedAddress || !known(price) || price <= 0) return null;
  const out: SaleCompInput = { formattedAddress, price, manual: c.source === "manual" };
  const id = clip(c.externalId ?? "", 300);
  if (id && c.source === "suggested") out.id = id;
  const sqft = nonNegInt(c.sqft);
  if (sqft !== undefined) out.squareFootage = sqft;
  const beds = nonNeg(c.beds);
  if (beds !== undefined) out.bedrooms = beds;
  const baths = nonNeg(c.baths);
  if (baths !== undefined) out.bathrooms = baths;
  const miles = nonNeg(c.miles);
  if (miles !== undefined) out.distance = miles;
  const status = clip(c.status, 30);
  if (status) out.status = status;
  const listed = clip(c.listedDate, 40);
  if (listed) out.listedDate = listed;
  const removed = clip(c.removedDate, 40);
  if (removed) out.removedDate = removed;
  const dom = nonNegInt(c.dom);
  if (dom !== undefined) out.daysOnMarket = dom;
  return out;
}

/** Solo los marcados, en el orden de la lista, como máximo 10. */
export function selectedSaleComps(comps: Comp[]): SaleCompInput[] {
  const out: SaleCompInput[] = [];
  for (const c of comps) {
    if (!c.use) continue;
    const row = saleCompFromRow(c);
    if (!row) continue;
    out.push(row);
    if (out.length >= MAX_SELECTED_COMPS) break;
  }
  return out;
}

/** Sliders: mismos límites, pasos y reglas de "atractivo" que el handoff. */
export const SLIDERS = {
  rate: { min: 0, max: 20, step: 0.25 },
  points: { min: 0, max: 10, step: 0.25 },
  months: { min: 1, max: 60, step: 1 },
} as const;
export type SliderKey = keyof typeof SLIDERS;
export type Appeal = "green-min" | "green-range" | "yellow" | "error" | "none";

export function appeal(key: SliderKey, raw: string, plan: ExitPlan | ""): Appeal {
  const v = num(raw);
  if (v === null) return "none";
  const valid = known(v) && (key === "months" ? v > 0 : v >= 0) && (key !== "points" || v <= 100);
  if (!valid) return "error";
  if (key === "months") {
    if (plan !== "flip") return "none";
    if (v > 12) return "yellow";
    return v >= 6 ? "green-range" : "none";
  }
  return v < (key === "rate" ? 9 : 2) ? "yellow" : "green-min";
}

/** Préstamo que correspondería a la cobertura elegida (para la sugerencia "Use $X loan request"). */
export function coverageAmount(d: DealDraft): number | null {
  const p = purchaseAmount(d), r = num(d.rehab), c = num(d.closingCosts);
  if (p === null) return null;
  if (d.coverage === "purchase") return p;
  if (d.coverage === "rehab") return known(r) ? p + r : null;
  if (d.coverage === "all") return known(r) && known(c) ? p + r + c : null;
  return null;
}

export type Funding = {
  commitment: number | null;
  purchaseFunding: number | null;
  rehabFunding: number | null;
  otherFunding: number | null;
  appliedAtClosing: number | null;
  rehabAtClosing: number | null;
  totalAtClosing: number | null;
  holdback: number | null;
  cashToClose: number | null;
  cashToCloseMissing: ("closingCosts" | "points")[];
  remainingRehab: number | null;
  pointsAmount: number | null;
};

/** Reparto del préstamo pedido y efectivo estimado al cierre (estimación limitada del handoff). */
export function funding(d: DealDraft): Funding {
  const L = num(d.loan), P = purchaseAmount(d), R = num(d.rehab), C = num(d.closingCosts), pts = num(d.points);
  const commitment = known(L) ? L : null;
  const ex = (v: string) => (known(num(v)) ? (num(v) as number) : null);
  let pf = ex(d.fundPurchase), rf = ex(d.fundRehab), of = ex(d.fundOther);
  if (commitment !== null) {
    if (pf === null) pf = P !== null ? Math.min(P, commitment) : null;
    if (rf === null) rf = pf !== null && known(R) ? Math.max(0, Math.min(R, commitment - pf)) : null;
    if (of === null) of = pf !== null && rf !== null ? Math.max(0, commitment - pf - rf) : null;
  }
  const pointsAmount = commitment !== null && known(pts) ? (commitment * pts) / 100 : null;
  const applied = pf !== null && of !== null ? pf + of : null;
  const release = ex(d.initialRelease);
  const rehabAtClosing = rf === null ? null : d.mode === "closing" ? rf : d.mode === "draws" ? release : null;
  const totalAtClosing = applied !== null && rehabAtClosing !== null ? applied + rehabAtClosing : applied;
  const holdback = rf === null ? null : d.mode === "draws" ? (release === null ? null : Math.max(0, rf - release)) : d.mode === "closing" ? 0 : null;
  const missing: ("closingCosts" | "points")[] = [];
  if (!known(C)) missing.push("closingCosts");
  if (!known(pts)) missing.push("points");
  const cashToClose = P !== null && applied !== null ? Math.max(0, P + (known(C) ? C : 0) + (pointsAmount ?? 0) - applied) : null;
  const remainingRehab = known(R) && rf !== null ? Math.max(0, R - rf) : null;
  return { commitment, purchaseFunding: pf, rehabFunding: rf, otherFunding: of, appliedAtClosing: applied, rehabAtClosing, totalAtClosing, holdback, cashToClose, cashToCloseMissing: missing, remainingRehab, pointsAmount };
}

export type Projection = {
  payment: number | null;
  interest: number | null;
  pointsAmount: number | null;
  lenderEarns: number | null;
  otherCosts: number | null;
  otherCostsComplete: boolean;
  netProfit: number | null;
  ltv: number | null;
  ltvTone: "green" | "yellow" | "red" | null;
  margin: number | null;
  drop10: number | null;
};

/** Proyección del prestatario y lo que gana el prestamista (interés solo, sin comisiones inventadas). */
export function projection(d: DealDraft): Projection {
  const L = num(d.loan), rate = num(d.rate), m = num(d.months), S = num(d.sale), P = purchaseAmount(d), R = num(d.rehab);
  const C = num(d.closingCosts), H = num(d.holdingMonthly), sell = num(d.sellingPct), pts = num(d.points);
  const payment = known(L) && known(rate) ? Math.round((L * rate) / 100 / 12) : null;
  const interest = payment !== null && known(m) ? payment * m : null;
  const pointsAmount = known(L) && known(pts) ? (L * pts) / 100 : null;
  const lenderEarns = interest !== null ? interest + (pointsAmount ?? 0) : null;
  const parts = [known(C) ? C : null, known(H) && known(m) ? H * m : null, known(sell) && known(S) ? (sell / 100) * S : null, pointsAmount, interest];
  const otherCostsComplete = parts.every((x) => x !== null);
  const otherCosts = parts.some((x) => x !== null) ? parts.reduce<number>((a, x) => a + (x ?? 0), 0) : null;
  const netProfit = known(S) && P !== null && known(R) ? S - P - R - (otherCosts ?? 0) : null;
  const ltv = known(L) && known(S) && S > 0 ? (L / S) * 100 : null;
  const ltvTone = ltv === null ? null : ltv < 70 ? "green" : ltv < 80 ? "yellow" : "red";
  const margin = netProfit !== null && known(S) && S > 0 ? (netProfit / S) * 100 : null;
  const drop10 = netProfit !== null && known(S) ? netProfit - 0.1 * S : null;
  return { payment, interest, pointsAmount, lenderEarns, otherCosts, otherCostsComplete, netProfit, ltv, ltvTone, margin, drop10 };
}

export type StepErrors = Partial<Record<string, string>>;
type ErrCopy = {
  address: string; city: string; state: string; zip: string; plan: string; propType: string; number: string; yearBuilt: string; lotSize: string;
  purchase: string; rehab: string; loan: string; points: string; months: string; bio: string;
};

export const BIO_MAX = 600;

/** Validación por paso con mensajes en línea. Solo exige lo que la API necesita para crear el LoanRequest. */
export function validateStep(step: number, d: DealDraft, e: ErrCopy): StepErrors {
  const out: StepErrors = {};
  const badNum = (k: keyof DealDraft) => { const v = num(String(d[k])); if (v !== null && (Number.isNaN(v) || v < 0)) out[k] = e.number; };
  if (step === 1) {
    if (!d.address.trim()) out.address = e.address;
    if (!d.city.trim()) out.city = e.city;
    if (!/^[A-Za-z]{2}$/.test(d.state.trim())) out.state = e.state;
    if (!d.zip.trim()) out.zip = e.zip;
    if (!d.plan) out.plan = e.plan;
  }
  if (step === 2) {
    (["beds", "baths", "sqft"] as const).forEach(badNum);
    const y = num(d.yearBuilt);
    if (y !== null && (!known(y) || !Number.isInteger(y) || y < 1800 || y > new Date().getFullYear() + 2)) out.yearBuilt = e.yearBuilt;
    const lot = lotSizeToSqft(d.lotSize);
    if (lot !== null && !known(lot)) out.lotSize = e.lotSize;
    if (d.propertyType === null) out.propertyType = e.propType; // la API exige propertyType
  }
  if (step === 4) {
    const p = num(d.purchase), r = num(d.rehab), l = num(d.loan), pts = num(d.points), m = num(d.months);
    if (!known(p) || p <= 0) out.purchase = e.purchase;
    if (!known(r) || r < 0) out.rehab = e.rehab;
    if (!known(l) || l <= 0) out.loan = e.loan;
    (["sale", "rate", "closingCosts", "holdingMonthly", "sellingPct", "fundPurchase", "fundRehab", "fundOther", "initialRelease"] as const).forEach(badNum);
    if (pts !== null && (!known(pts) || pts < 0 || pts > 100)) out.points = e.points;
    if (m !== null && (!known(m) || m <= 0)) out.months = e.months;
  }
  if (step === 5) {
    if (d.bio.length > BIO_MAX) out.bio = e.bio;
  }
  return out;
}

/** 👊 en cada pestaña: el paso tiene lo mínimo para el deck. */
export function stepsDone(d: DealDraft, photos: number): boolean[] {
  const v1 = Object.keys(validateStep(1, d, {} as ErrCopy)).length === 0;
  const v2 = Object.keys(validateStep(2, d, {} as ErrCopy)).length === 0 && photos > 0;
  const v3 = d.comps.some((c) => c.use);
  const v4 = Object.keys(validateStep(4, d, {} as ErrCopy)).length === 0;
  const v5 = Boolean(d.market.trim() || d.bio.trim() || Object.values(d.strategies).some(Boolean));
  return [v1, v2, v3, v4, v5];
}

const ISO_DAY = (offsetDays: number, now: number) => new Date(now + offsetDays * 86400000).toISOString().slice(0, 10);

/** Misma foto o archivo = mismos datos. Si cambia el formulario, la huella cambia y se puede crear otro trato. */
export function dealFingerprint(
  d: DealDraft,
  photos: { id: string; name: string; size: number }[],
  files: { name: string; size: number; lastModified: number }[],
): string {
  return JSON.stringify({ d, photos, files });
}

/**
 * Cuerpo del POST /api/borrowers/me/loan-requests (createLoanRequestSchema del back).
 * Solo lleva campos que la API acepta hoy; lo demás queda en el estado del cliente (ver README "Necesita backend").
 */
export function toLoanRequestPayload(d: DealDraft, opts: { lookupPropertyType: string | null; propertyTypeTouched: boolean; now: number }) {
  const int = (v: string) => { const n = num(v); return known(n) ? Math.round(n) : undefined; };
  const dec = (v: string) => { const n = num(v); return known(n) ? n : undefined; };
  const lot = lotSizeToSqft(d.lotSize);
  const year = int(d.yearBuilt);
  const property = {
    addressLine1: d.address.trim(),
    city: d.city.trim(),
    state: d.state.trim().toUpperCase(),
    postalCode: d.zip.trim(),
    // Sin valor por defecto: el tipo viene del lookup o de lo que elige el usuario (validado en el paso 2).
    propertyType: (!opts.propertyTypeTouched && opts.lookupPropertyType) || (d.propertyType === null ? undefined : PROP_TYPE_ENUM[d.propertyType]),
    bedrooms: int(d.beds),
    bathrooms: dec(d.baths),
    squareFootage: int(d.sqft),
    lotSize: known(lot) ? lot : undefined,
    yearBuilt: year !== undefined && year >= 1800 ? year : undefined,
    afterRepairValue: dec(d.sale),
    // El mismo presupuesto de remodelación que rehabAmount. La propiedad lo acepta aparte.
    estimatedRepairCost: dec(d.rehab),
  };
  const saleComps = selectedSaleComps(d.comps);
  return {
    property: Object.fromEntries(Object.entries(property).filter(([, v]) => v !== undefined && v !== "")),
    projectType: d.plan ? PLAN_TO_PROJECT[d.plan] : undefined, // el paso 1 exige el plan
    purchasePrice: purchaseAmount(d) ?? undefined,
    rehabAmount: dec(d.rehab),
    totalLoanAmountRequested: dec(d.loan),
    requestedClosingDate: ISO_DAY(30, opts.now), // igual que antes: 30 días, la API espera YYYY-MM-DD
    visibility: "PUBLIC" as const,
    // Opcional y solo al crear: PATCH no modifica saleComps.
    ...(saleComps.length ? { saleComps } : {}),
  };
}
