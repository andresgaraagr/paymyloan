// Adaptador de comps sugeridos por Scout (RentCast). Hoy el back no lo tiene:
// PB-016 (`POST /api/properties/:id/rentcast-comps`, guarda `Property.saleCompsSnapshot`)
// no está implementado; `src/services/rentcast.service.ts` solo hace el lookup de la propiedad.
// Cuando exista, solo cambia el cuerpo de `fetchSuggestedComps` (ver TODO). El paso 3 ya
// muestra el estado vacío, etiqueta cada comp como `suggested` o `manual` y mezcla ambos.
import type { Comp } from "./analyzerModel";

export type SuggestedCompsQuery = {
  /** id de la Property del back; solo existe después de crear el LoanRequest (D-S2-25). */
  propertyId: string | null;
  address: string;
  city: string;
  state: string;
  zip: string;
};

export type SuggestedCompsUnavailableReason = "not_available_yet" | "no_property" | "request_failed";

export type SuggestedCompsResult =
  | { status: "ok"; comps: Comp[] }
  | { status: "unavailable"; reason: SuggestedCompsUnavailableReason; comps: [] };

/** Forma esperada de cada venta en `saleCompsSnapshot` (D-S2-7). Ajustar al payload real de PB-016. */
export type SaleCompSnapshotItem = {
  formattedAddress?: string;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  distance?: number;
  daysOnMarket?: number;
  lastSaleDate?: string;
  lastSalePrice?: number;
  price?: number;
};

const str = (v: unknown) => (v == null ? "" : String(v));

/** saleCompsSnapshot → filas del paso 3, marcadas como `suggested` y sin seleccionar. */
export function mapSaleCompsSnapshot(items: SaleCompSnapshotItem[]): Comp[] {
  return items.map((x, i) => ({
    id: `s${i}-${str(x.formattedAddress)}`,
    source: "suggested",
    address: str(x.formattedAddress),
    beds: str(x.bedrooms),
    baths: str(x.bathrooms),
    sqft: str(x.squareFootage),
    miles: str(x.distance),
    dom: str(x.daysOnMarket),
    soldDate: str(x.lastSaleDate).slice(0, 10),
    price: str(x.lastSalePrice ?? x.price),
    use: false,
  }));
}

export async function fetchSuggestedComps(query: SuggestedCompsQuery): Promise<SuggestedCompsResult> {
  void query;
  // TODO(PB-016): cuando el back exponga `POST /api/properties/:id/rentcast-comps`, reemplazar este cuerpo por:
  //   if (!query.propertyId) return { status: "unavailable", reason: "no_property", comps: [] };
  //   const res = await apiFetch(`/api/properties/${query.propertyId}/rentcast-comps`, { method: "POST" });
  //   if (!res.ok) return { status: "unavailable", reason: "request_failed", comps: [] };
  //   const snapshot: SaleCompSnapshotItem[] = (await res.json()).data?.saleCompsSnapshot ?? [];
  //   return { status: "ok", comps: mapSaleCompsSnapshot(snapshot) };
  return { status: "unavailable", reason: "not_available_yet", comps: [] };
}
