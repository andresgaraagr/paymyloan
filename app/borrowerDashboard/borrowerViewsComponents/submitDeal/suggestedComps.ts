// Comps sugeridos: GET /api/borrowers/me/property-comps (rol BORROWER).
// Son listados de RentCast, no ventas cerradas. Vacío = []. Nunca inventamos filas.
import { API_ROUTES } from "@/app/lib/endpoints";
import { ApiError, api } from "@/app/lib/apiFetch";
import { MAX_SELECTED_COMPS, known, num, type Comp } from "./analyzerModel";

export type SuggestedCompsQuery = {
  /** Dirección completa: "calle, ciudad, ST zip". */
  address: string;
  /** Entero positivo, o null para omitir el query param (el back usa el sqft de RentCast). */
  squareFootage: number | null;
  /** False: no llamar. El endpoint es solo BORROWER (demo pública / otro rol). */
  canFetch: boolean;
};

export type SuggestedCompsUnavailableReason =
  | "not_borrower"
  | "not_configured"
  | "rentcast_error"
  | "validation"
  | "forbidden"
  | "request_failed";

export type SuggestedCompsResult =
  | { status: "ok"; comps: Comp[] }
  | { status: "unavailable"; reason: SuggestedCompsUnavailableReason; comps: [] };

export function compsQueryAddress(parts: { address: string; city: string; state: string; zip: string }): string {
  const stateZip = [parts.state.trim(), parts.zip.trim()].filter(Boolean).join(" ");
  return [parts.address.trim(), parts.city.trim(), stateZip].filter(Boolean).join(", ");
}

/** Solo un entero positivo viaja como `squareFootage`. Cualquier otra cosa se omite. */
export function compsQuerySqft(raw: string): number | null {
  const n = num(raw);
  if (!known(n) || n <= 0 || !Number.isInteger(n)) return null;
  return n;
}

export function propertyCompsUrl(address: string, squareFootage: number | null): string {
  const q = `address=${encodeURIComponent(address.trim())}`;
  const sq =
    squareFootage !== null && Number.isInteger(squareFootage) && squareFootage > 0
      ? `&squareFootage=${squareFootage}`
      : "";
  return `${API_ROUTES.borrowers.propertyComps}?${q}${sq}`;
}

function finite(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v.trim())) {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const numText = (v: unknown) => {
  const n = finite(v);
  return n === null ? "" : String(n);
};

/** Cada listado con dirección y precio. El resto, si falta, queda en blanco: no se rellena. */
export function mapRentcastListings(items: unknown[]): Comp[] {
  const out: Comp[] = [];
  items.forEach((raw, i) => {
    if (!raw || typeof raw !== "object") return;
    const x = raw as Record<string, unknown>;
    const address = text(x.formattedAddress);
    const price = finite(x.price);
    if (!address || price === null || price <= 0) return;
    const status = text(x.status).slice(0, 30);
    const externalId = text(x.id).slice(0, 300);
    const idSource = externalId || `${i}-${address}`;
    out.push({
      id: `s-${idSource}`,
      externalId: externalId || undefined,
      source: "suggested",
      address,
      beds: numText(x.bedrooms),
      baths: numText(x.bathrooms),
      sqft: numText(x.squareFootage),
      miles: numText(x.distance),
      dom: numText(x.daysOnMarket),
      soldDate: "",
      listedDate: text(x.listedDate),
      removedDate: text(x.removedDate),
      status,
      price: String(price),
      use: false,
    });
  });
  return out;
}

/**
 * Reemplaza los sugeridos y conserva los manuales.
 * Si el mismo domicilio ya estaba marcado y todavía hay cupo, sigue marcado.
 */
export function mergeSuggestedComps(prev: Comp[], incoming: Comp[]): Comp[] {
  const manuals = prev.filter((c) => c.source === "manual");
  const kept = new Set(
    prev.filter((c) => c.source === "suggested" && c.use).map((c) => c.address.trim().toLowerCase()),
  );
  let room = MAX_SELECTED_COMPS - manuals.filter((c) => c.use).length;
  const suggested = incoming.map((c) => {
    if (room > 0 && kept.has(c.address.trim().toLowerCase())) {
      room -= 1;
      return { ...c, use: true };
    }
    return { ...c, use: false };
  });
  return [...suggested, ...manuals];
}

function reasonFromError(err: unknown): SuggestedCompsUnavailableReason {
  if (err instanceof ApiError) {
    if (err.status === 503 || err.code === "RENTCAST_NOT_CONFIGURED") return "not_configured";
    if (err.status === 502 || err.code === "RENTCAST_ERROR") return "rentcast_error";
    if (err.status === 400 || err.code === "VALIDATION_ERROR") return "validation";
    if (err.status === 403 || err.code === "FORBIDDEN") return "forbidden";
  }
  return "request_failed";
}

export async function fetchSuggestedComps(query: SuggestedCompsQuery): Promise<SuggestedCompsResult> {
  if (!query.canFetch) return { status: "unavailable", reason: "not_borrower", comps: [] };
  const address = query.address.trim();
  if (address.length < 5) return { status: "unavailable", reason: "validation", comps: [] };
  try {
    const data = await api<unknown>(propertyCompsUrl(address, query.squareFootage));
    return { status: "ok", comps: mapRentcastListings(Array.isArray(data) ? data : []) };
  } catch (err) {
    return { status: "unavailable", reason: reasonFromError(err), comps: [] };
  }
}
