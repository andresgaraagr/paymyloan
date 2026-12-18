"use client";

import { apiFetch } from "@/app/lib/apiFetch";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import OffersSentView from "../OffersSentView";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";
import { formatDealNumber } from "@/app/lib/dealNumber";

// Interfaces para mapear los datos del backend a la vista
interface PropertyData {
  addressLine1?: string;
  city: string;
  state: string;
  postalCode?: string;
  afterRepairValue?: number | string;
}

interface LoanRequestItem {
  id: string;
  property: PropertyData;
  projectType: string;
  totalLoanAmountRequested: number | string;
  rehabAmount?: number | string;
  requestedClosingDate: string;
  status: string;
  createdAt?: string;
  _count?: {
    quotes?: number;
  };
  quotes?: any[];
  lat?: number;
  lng?: number;
}

export default function BrowseDealsView() {
  const { t, lang } = useSite();
  const m = t.marketplace;
  const isEs = lang === "es";

  // Estados de datos
  const [deals, setDeals] = useState<LoanRequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

// Estados de filtros
  const [activeFilter, setActiveFilter] = useState<string>("ALL"); // ALL, BRIDGE, SLOW_FLIP, NEW
  const [filterState, setFilterState] = useState("");
  const [filterZip, setFilterZip] = useState("");
  const [filterLtv, setFilterLtv] = useState("");

  const [viewMode, setViewMode] = useState<"map" | "grid">("map");
  const [bucket, setBucket] = useState<"pitched" | "refi" | "owned" | "declined">("pitched");
  const [mapCenter, setMapCenter] = useState<[number, number]>([35.13, -89.99]);
  const [mapZoom, setMapZoom] = useState<number>(11);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  // Configuracion visual de estados
  const statusConfig: Record<string, { color: string; label: string; pillClass: string }> = {
    PUBLISHED: { color: "#16a34a", label: isEs ? "Necesita Fondeo" : "Needs Funding", pillClass: "bg-[#f0fdf4] text-[#16a34a]" },
    MATCHED: { color: "#2563eb", label: isEs ? "Fondeo Activo" : "Active Funding", pillClass: "bg-[#eff6ff] text-[#2563eb]" },
    CLOSED: { color: "#6b7280", label: isEs ? "Cerrado" : "Closed", pillClass: "bg-[#f3f4f6] text-[#6b7280]" },
    DRAFT: { color: "#8898aa", label: "Borrador", pillClass: "bg-surface-2 text-ink-3" }
  };

  // Fetch de tratos
  useEffect(() => {
    async function fetchDeals() {
      try {
        const response = await apiFetch(API_ROUTES.marketplace.loanRequests);

        if (!response.ok) throw new Error(m.errorFetch);
        const json = await response.json();

        if (json.success) {
          setDeals(json.data.items || []);
        } else {
          throw apiErrorFromBody(json, response.status, m.errorFetch);
        }
      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchDeals();
  }, [m.errorFetch, m.errorNetwork]);

  // Filtrado de tratos
  const filteredDeals = useMemo(() => {
    return deals.filter(deal => {
      // Ocultar borradores del marketplace
      if (deal.status === "DRAFT") return false;

      // Filtro de chips (Tipo de proyecto o Novedad)
      if (activeFilter === "BRIDGE" && deal.projectType !== "FIX_AND_FLIP") return false;
      if (activeFilter === "SLOW_FLIP" && deal.projectType !== "SLOW_FLIP") return false;
      if (activeFilter === "NEW") {
        if (!deal.createdAt) return false;
        const daysOld = (new Date().getTime() - new Date(deal.createdAt).getTime()) / 86400000;
        if (daysOld > 7) return false;
      }
      
      // Filtros de texto/desplegables
      if (filterState && deal.property?.state !== filterState) return false;
      if (filterZip && (!deal.property?.postalCode || !deal.property.postalCode.includes(filterZip))) return false;
      
      const arv = Number(deal.property?.afterRepairValue || 0);
      const loan = Number(deal.totalLoanAmountRequested || 0);
      const ltv = arv > 0 ? (loan / arv) * 100 : 0;
      
      if (filterLtv && ltv >= parseInt(filterLtv)) return false;
      
      return true;
    });
  }, [deals, activeFilter, filterState, filterZip, filterLtv]);

  // Funciones de utilidad
  const formatCurrency = (val: number | string) => {
    const n = Number(val);
    if (n >= 1000000) return '$' + (n/1000000).toFixed(2).replace(/\.?0+$/,'') + 'M';
    if (n >= 1000) return '$' + (n/1000).toFixed(0) + 'K';
    return '$' + n;
  };

  const getCalculatedLtv = (deal: LoanRequestItem) => {
    const arv = Number(deal.property?.afterRepairValue || 0);
    const loan = Number(deal.totalLoanAmountRequested || 0);
    return arv > 0 ? Math.round((loan / arv) * 100) : 0;
  };

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return "";
    const diff = new Date().getTime() - new Date(dateString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours/24)}d ago`;
  };

  // Stats calculation
  const activeDealsCount = deals.filter(d => d.status === "PUBLISHED" || d.status === "MATCHED").length;
  const avgLoanAmt = deals.length > 0 ? deals.reduce((acc, d) => acc + Number(d.totalLoanAmountRequested || 0), 0) / deals.length : 0;
  const avgLtvVal = deals.length > 0 ? deals.reduce((acc, d) => acc + getCalculatedLtv(d), 0) / deals.length : 0;

  return (
    <div className="animate-in fade-in flex flex-col bg-surface font-sans text-ink duration-300">
      <div className="mb-[20px] flex items-center justify-between">
        <div className="text-[22px] font-[700] tracking-[-0.3px] text-ink">{m.title || "Browse deals"}</div>
      </div>

      {/* STATS STRIP */}
      <div className="mb-[24px] grid grid-cols-1 gap-[1px] overflow-hidden rounded-[10px] border border-rule bg-rule md:grid-cols-3">
        <div className="bg-surface p-[16px_20px]">
          <div className="mb-[6px] text-[11px] font-[600] uppercase tracking-[0.5px] text-ink-3">Active deals</div>
          <div className="text-[22px] font-[700] tracking-[-0.5px] text-ink">{activeDealsCount}</div>
        </div>
        <div className="bg-surface p-[16px_20px]">
          <div className="mb-[6px] text-[11px] font-[600] uppercase tracking-[0.5px] text-ink-3">Avg loan amount</div>
          <div className="text-[22px] font-[700] tracking-[-0.5px] text-ink">{formatCurrency(avgLoanAmt)}</div>
        </div>
        <div className="bg-surface p-[16px_20px]">
          <div className="mb-[6px] text-[11px] font-[600] uppercase tracking-[0.5px] text-ink-3">Avg LTV</div>
          <div className="text-[22px] font-[700] tracking-[-0.5px] text-ink">{Math.round(avgLtvVal)}%</div>
        </div>
      </div>

      {/* FILTER ROW */}
      <div className="mb-[20px] flex flex-wrap items-center gap-[8px]">
        <button onClick={() => setActiveFilter("ALL")} className={`cursor-pointer rounded-[20px] border px-[12px] py-[6px] font-sans text-[12px] font-[500] transition-colors ${activeFilter === "ALL" ? "border-accent bg-accent-soft text-accent" : "border-rule bg-surface text-ink-2 hover:border-ink-3 hover:text-ink"}`}>{isEs ? "Todos" : "All"}</button>
        <button onClick={() => setActiveFilter("BRIDGE")} className={`cursor-pointer rounded-[20px] border px-[12px] py-[6px] font-sans text-[12px] font-[500] transition-colors ${activeFilter === "BRIDGE" ? "border-accent bg-accent-soft text-accent" : "border-rule bg-surface text-ink-2 hover:border-ink-3 hover:text-ink"}`}>Bridge</button>
        <button onClick={() => setActiveFilter("SLOW_FLIP")} className={`cursor-pointer rounded-[20px] border px-[12px] py-[6px] font-sans text-[12px] font-[500] transition-colors ${activeFilter === "SLOW_FLIP" ? "border-accent bg-accent-soft text-accent" : "border-rule bg-surface text-ink-2 hover:border-ink-3 hover:text-ink"}`}>Slow flip</button>
        <button onClick={() => setActiveFilter("NEW")} className={`cursor-pointer rounded-[20px] border px-[12px] py-[6px] font-sans text-[12px] font-[500] transition-colors ${activeFilter === "NEW" ? "border-accent bg-accent-soft text-accent" : "border-rule bg-surface text-ink-2 hover:border-ink-3 hover:text-ink"}`}>{isEs ? "Nuevos" : "New this week"}</button>
        
        <div className="mx-[4px] h-[20px] w-[1px] bg-rule"></div>
        
        <select value={filterState} onChange={(e) => setFilterState(e.target.value)} className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[10px] py-[6px] font-sans text-[12px] text-ink-2 outline-none focus:border-accent">
          <option value="">{isEs ? "Todos los Estados" : "Any state"}</option>
          <option value="TN">TN</option>
          <option value="MS">MS</option>
          <option value="AR">AR</option>
        </select>

        <input 
          type="text" 
          placeholder="ZIP" 
          value={filterZip} 
          onChange={(e) => setFilterZip(e.target.value)} 
          className="w-[80px] rounded-[6px] border border-rule bg-surface px-[10px] py-[6px] font-sans text-[12px] text-ink-2 outline-none focus:border-accent"
        />
        
        <select value={filterLtv} onChange={(e) => setFilterLtv(e.target.value)} className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[10px] py-[6px] font-sans text-[12px] text-ink-2 outline-none focus:border-accent">
          <option value="">LTV: {isEs ? "Cualquiera" : "Any"}</option>
          <option value="65">&le; 65%</option>
          <option value="70">&le; 70%</option>
          <option value="75">&le; 75%</option>
          <option value="80">&le; 80%</option>
        </select>
        
        <div className="ml-auto flex items-center gap-[6px]">
          <span className="text-[12px] text-ink-3">
            {isEs ? "Mostrando" : "Showing"} <strong className="font-[600] text-ink">{filteredDeals.length}</strong> {isEs ? "tratos" : "deals"}
          </span>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["pitched", "refi", "owned", "declined"] as const).map((key) => (
          <button key={key} type="button" onClick={() => setBucket(key)} className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${bucket === key ? "bg-accent text-white" : "border border-rule text-ink-2"}`}>
            {t.uiV14.inbox[key]}
          </button>
        ))}
      </div>
      {bucket !== "pitched" ? (
        <p className="mb-6 rounded-lg border border-dashed border-rule px-4 py-6 text-center text-[13px] text-ink-3">{t.uiV14.inbox.emptyBucket}</p>
      ) : isLoading ? (
        <div className="py-10 text-center text-[13px] text-ink-3">{m.loading}</div>
      ) : filteredDeals.length === 0 ? (
        <div className="py-10 text-center text-[13px] text-ink-3">{m.empty}</div>
      ) : (
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:grid-cols-3">
          {filteredDeals.map(deal => {
            const ltv = getCalculatedLtv(deal);
            const isSlowFlip = deal.projectType === 'SLOW_FLIP';
            
            return (
              <Link href={`/lenderDashboard/browse-deals/${deal.id}`} key={deal.id} className="flex cursor-pointer flex-col overflow-hidden rounded-[10px] border border-rule bg-surface tracking-normal text-ink no-underline transition-all hover:border-ink-3 hover:shadow-card">
                
                <div className="border-b border-rule p-[18px_18px_14px]">
                  <div className="mb-[8px] flex items-center justify-between">
                    <span className={`inline-flex items-center gap-[5px] rounded-[10px] px-[10px] py-[3px] text-[11px] font-[600] ${isSlowFlip ? 'bg-success-soft text-success' : 'bg-accent-soft text-accent'}`}>
                      {isSlowFlip ? '🏡 Slow flip' : '⚡ Bridge'}
                    </span>
                  </div>
                  <div className="mb-[2px] text-[14px] font-[700] text-ink">{t.uiV14.anon.dealNo} {formatDealNumber(deal.id)}</div>
                  <div className="text-[12px] text-ink-3">{[deal.property?.city, deal.property?.state].filter(Boolean).join(", ")}</div>
                </div>
                
                <div className="grid grid-cols-2 gap-[10px] p-[14px_18px]">
                  <div className="flex flex-col gap-[2px]">
                    <div className="text-[10px] font-[600] uppercase tracking-[0.4px] text-ink-3">{isSlowFlip ? (isEs ? "Monto" : "Loan amount") : (isEs ? "Solicitud" : "Loan request")}</div>
                    <div className="text-[14px] font-[700] text-ink">{formatCurrency(deal.totalLoanAmountRequested)}</div>
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <div className="text-[10px] font-[600] uppercase tracking-[0.4px] text-ink-3">{isSlowFlip ? (isEs ? "Compra" : "Purchase price") : "ARV"}</div>
                    <div className="text-[14px] font-[700] text-ink">{formatCurrency(deal.property?.afterRepairValue || 0)}</div>
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <div className="text-[10px] font-[600] uppercase tracking-[0.4px] text-ink-3">{isEs ? "Tasa/Plazo" : "Rate/Term"}</div>
                    <div className="text-[14px] font-[700] text-ink">{isEs ? "Por definir" : "TBD by you"}</div>
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <div className="text-[10px] font-[600] uppercase tracking-[0.4px] text-ink-3">{isSlowFlip ? (isEs ? "P&I Mensual" : "Monthly P&I") : "Rehab"}</div>
                    <div className="text-[14px] font-[700] text-ink">{formatCurrency(deal.rehabAmount || 0)}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-bg p-[12px_18px]">
                  <div className="mr-[16px] flex flex-1 flex-col gap-[4px]">
                    <div className="text-[10px] font-[600] uppercase tracking-[0.4px] text-ink-3">LTV</div>
                    <div className="h-[4px] overflow-hidden rounded-[2px] bg-rule">
                      <div className="h-full rounded-[2px] transition-all duration-300" style={{ width: `${ltv}%`, backgroundColor: isSlowFlip ? 'var(--success)' : 'var(--accent)' }}></div>
                    </div>
                    <div className="mt-[2px] text-[11px] font-[700]" style={{ color: isSlowFlip ? 'var(--success)' : 'var(--accent)' }}>{ltv}%</div>
                  </div>
                  <div className="flex flex-col items-end gap-[6px]">
                    <div className="text-right text-[11px] text-ink-3"><strong className="block text-[13px] text-ink">{deal._count?.quotes || 0}</strong> {isEs ? 'ofertas' : 'offers'}</div>
                    <button className="cursor-pointer whitespace-nowrap rounded-[6px] border-none px-[14px] py-[7px] font-sans text-[12px] font-[600] text-white hover:opacity-90" style={{ backgroundColor: isSlowFlip ? '#2e7d32' : '#635bff' }}>
                      {t.uiV14.inbox.review}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-rule p-[10px_18px]">
                  <div className="flex items-center gap-[7px]">
                    <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-rule bg-bg text-[10px] text-ink-3">🔒</div>
                    <span className="text-[11px] italic text-ink-3">{isEs ? 'Identidad oculta' : 'Borrower identity hidden'}</span>
                  </div>
                  <span className="text-[11px] text-ink-3">
                    {getTimeAgo(deal.createdAt)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* MIS OFERTAS ENVIADAS */}
      <div className="mt-[40px] border-t border-rule pt-[28px]">
        <OffersSentView />
      </div>
    </div>
  );
}
