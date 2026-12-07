"use client";

import { apiFetch } from "@/app/lib/apiFetch";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";

interface LoanQuote {
  id: string;
  status: string;
  principalAmount: number | string;
  interestRate: number | string;
  createdAt?: string;
  amortizationTermMonths: number;
  negotiationStartedAt?: string | null;
  lenderCompanyId?: string;
  lenderCompany?: { companyName?: string } | null;
}

interface LoanRequestItem {
  id: string;
  property: {
    addressLine1: string;
    city: string;
    state: string;
  };
  projectType?: string;
  quotes?: LoanQuote[];
}

type OfferTab = "all" | "draft" | "sent" | "accepted" | "notSelected";

/**
 * Pestanas del mockup v1.13 (All · Draft · Sent · Accepted · Not Selected) -> estados de LoanQuote.
 * - Draft: la API no tiene un estado DRAFT para cotizaciones; la pestana queda vacia.
 * - Sent: SUBMITTED.
 * - Accepted: SELECTED.
 * - Not Selected: DECLINED (el prestatario eligio otra oferta o retiro la solicitud).
 * - WITHDRAWN (el lender la retiro) y EXPIRED solo se ven en "All".
 */
const TAB_STATUSES: Record<Exclude<OfferTab, "all">, string[]> = {
  draft: ["DRAFT"],
  sent: ["SUBMITTED"],
  accepted: ["SELECTED"],
  notSelected: ["DECLINED"],
};

const TAB_ORDER: OfferTab[] = ["all", "draft", "sent", "accepted", "notSelected"];

interface OfferRow {
  deal: LoanRequestItem;
  quote: LoanQuote;
}

export default function OffersSentView() {
  const { t } = useSite();
  const os = t.dashboardLender.offersSent;
  const none = os.noData;

  const [dealsWithOffers, setDealsWithOffers] = useState<LoanRequestItem[]>([]);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<OfferTab>("all");

  useEffect(() => {
    async function fetchSentOffers() {
      try {
        const res = await apiFetch(`${API_ROUTES.marketplace.loanRequests}?pageSize=100`);

        const json = await res.json();

        if (json.success) {
          // Filtramos solo los tratos que traen cotizaciones enviadas por este prestamista
          const items = json.data.items || [];
          const filteredDeals = items.filter((deal: LoanRequestItem) => deal.quotes && deal.quotes.length > 0);
          setDealsWithOffers(filteredDeals);
        } else {
          throw apiErrorFromBody(json, res.status, t.dashboardLender.errorFetch);
        }
      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }
    // Nombres de las entidades del lender (GET /api/lenders/me) para la columna "Lending Entity".
    async function fetchCompanyNames() {
      try {
        const res = await apiFetch(API_ROUTES.lenders.me);
        const json = await res.json();
        const companies: { id: string; companyName?: string; name?: string }[] = json?.data?.lenderCompanies || [];
        const map: Record<string, string> = {};
        companies.forEach((c) => {
          const name = c.companyName || c.name;
          if (c.id && name) map[c.id] = name;
        });
        setCompanyNames(map);
      } catch {
        // Sin nombres: la columna muestra "—".
      }
    }
    fetchSentOffers();
    fetchCompanyNames();
  }, [t.dashboardLender.errorFetch, t.dashboardLender.errorNetwork]);

  const formatCurrency = (val: number | string | null | undefined) => {
    if (val === null || val === undefined || val === "") return none;
    return Number(val).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });
  };

  const getStatusDisplay = (status: string) => {
    const s = (status || "").toUpperCase();
    let colorClass = "bg-[#f6f9fc] text-[#8898aa]"; // default / withdrawn / expired

    if (s === "SUBMITTED") colorClass = "bg-[#e3f2fd] text-[#1565c0]";
    if (s === "SELECTED") colorClass = "bg-[#e8f5e9] text-[#2e7d32]";
    if (s === "DECLINED") colorClass = "bg-[#fff8e1] text-[#b45309]";

    const label = os.status[s as keyof typeof os.status] || status || none;
    return { label, colorClass };
  };

  const planLabel = (projectType?: string) => {
    if (!projectType) return null;
    return os.plans[projectType as keyof typeof os.plans] || projectType.replace(/_/g, " ").toLowerCase();
  };

  const entityName = (quote: LoanQuote) =>
    quote.lenderCompany?.companyName || (quote.lenderCompanyId && companyNames[quote.lenderCompanyId]) || none;

  const termsLine = (quote: LoanQuote) => {
    const parts = [formatCurrency(quote.principalAmount), `${Number(quote.interestRate)}%`];
    if (quote.amortizationTermMonths) parts.push(`${quote.amortizationTermMonths} ${os.monthsShort}`);
    return parts.join(" · ");
  };

  const nextStep = (status: string) => {
    const s = (status || "").toUpperCase();
    const text = os.nextStep[s as keyof typeof os.nextStep];
    return text || none;
  };

  // Una fila por cotizacion (un lender puede ofertar con varias empresas)
  const allRows: OfferRow[] = useMemo(
    () => dealsWithOffers.flatMap((deal) => (deal.quotes || []).map((quote) => ({ deal, quote }))),
    [dealsWithOffers],
  );

  const rowsForTab = (key: OfferTab) =>
    key === "all" ? allRows : allRows.filter(({ quote }) => TAB_STATUSES[key].includes((quote.status || "").toUpperCase()));

  const visibleRows = rowsForTab(tab);

  const statusBadge = (quote: LoanQuote) => {
    const statusInfo = getStatusDisplay(quote.status);
    return (
      <>
        <span className={`inline-block rounded-[10px] px-[10px] py-[3px] text-[10px] font-[700] uppercase tracking-wide ${statusInfo.colorClass}`}>
          {statusInfo.label}
        </span>
        {quote.status === "SUBMITTED" && quote.negotiationStartedAt && (
          <div className="mt-1 text-[11px] font-[700] text-[#635bff]">{os.negotiating}</div>
        )}
      </>
    );
  };

  const propertyCell = (deal: LoanRequestItem) => {
    const plan = planLabel(deal.projectType);
    return (
      <>
        <div className="text-[13px] font-[700] text-[#0a2540]">{deal.property?.addressLine1 || os.addressHidden}</div>
        <div className="mt-[2px] text-[11px] text-[#8898aa]">
          {[deal.property?.city, deal.property?.state].filter(Boolean).join(", ")}
          {plan && <span className="ml-1 rounded-[6px] bg-[#f0efff] px-[6px] py-[1px] text-[10px] font-[700] text-[#635bff]">{plan}</span>}
        </div>
      </>
    );
  };

  const nextStepCell = (row: OfferRow) => {
    const text = nextStep(row.quote.status);
    if (text === none) return <span className="text-[12px] text-[#8898aa]">{none}</span>;
    return (
      <Link
        href={`/lenderDashboard/browse-deals/${row.deal.id}`}
        className="text-[12px] font-[600] text-[#635bff] no-underline transition-colors hover:text-[#0a2540] hover:underline"
      >
        {text} &rarr;
      </Link>
    );
  };

  const stateMessage = isLoading
    ? t.dashboardLender.loading
    : error
      ? error
      : visibleRows.length === 0
        ? allRows.length === 0
          ? os.empty
          : os.emptyTab
        : null;

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-[4px] text-[20px] font-[800] tracking-[-0.3px] text-[#0a2540]">
        {os.title}
      </div>
      <div className="mb-[16px] text-[13px] text-[#8898aa]">
        {os.subtitle}
      </div>

      {/* Pestanas por estado (mockup v1.13). Sin pestana "Expired": esas ofertas se ven en "All". */}
      <div role="tablist" aria-label={os.tabsAria} className="mb-[16px] flex max-w-full flex-wrap gap-[6px]">
        {TAB_ORDER.map((key) => {
          const active = tab === key;
          const count = rowsForTab(key).length;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-[12px] font-[600] transition-colors ${
                active
                  ? "border-[#d6d3ff] bg-[#f0efff] text-[#635bff]"
                  : "border-transparent text-[#425466] hover:bg-[#f6f9fc] hover:text-[#0a2540]"
              }`}
            >
              {os.tabs[key]}
              {!isLoading && !error && (
                <span className={`ml-1.5 text-[11px] ${active ? "text-[#635bff]" : "text-[#aab7c4]"}`}>({count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tabla (md+) */}
      <div className="hidden overflow-hidden rounded-[10px] border border-[#e6ebf1] bg-white shadow-sm md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              {[os.table.propertyPlan, os.table.lendingEntity, os.table.terms, os.table.status, os.table.nextStep].map((h) => (
                <th key={h} className="border-b border-[#e6ebf1] bg-[#f6f9fc] p-[12px_16px] text-[10px] font-[700] uppercase tracking-[0.5px] text-[#aab7c4]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stateMessage ? (
              <tr>
                <td colSpan={5} className={`p-[40px] text-center text-[13px] ${error ? "text-red-500" : "text-[#8898aa]"}`}>
                  {stateMessage}
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.quote.id} className="border-b border-[#f6f9fc] transition-colors hover:bg-[#fafbfd] last:border-none">
                  <td className="p-[14px_16px]">{propertyCell(row.deal)}</td>
                  <td className="p-[14px_16px] text-[13px] font-[600] text-[#425466]">{entityName(row.quote)}</td>
                  <td className="p-[14px_16px]">
                    <div className="text-[13px] font-[700] text-[#0a2540]">{termsLine(row.quote)}</div>
                  </td>
                  <td className="p-[14px_16px]">{statusBadge(row.quote)}</td>
                  <td className="p-[14px_16px]">{nextStepCell(row)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tarjetas (bajo md) */}
      <div className="space-y-3 md:hidden">
        {stateMessage ? (
          <div className={`rounded-[10px] border border-[#e6ebf1] bg-white p-[32px_16px] text-center text-[13px] ${error ? "text-red-500" : "text-[#8898aa]"}`}>
            {stateMessage}
          </div>
        ) : (
          visibleRows.map((row) => (
            <div key={row.quote.id} className="rounded-[10px] border border-[#e6ebf1] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">{propertyCell(row.deal)}</div>
                <div className="shrink-0 text-right">{statusBadge(row.quote)}</div>
              </div>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12px]">
                <dt className="text-[#8898aa]">{os.table.lendingEntity}</dt>
                <dd className="m-0 text-right font-[600] text-[#425466]">{entityName(row.quote)}</dd>
                <dt className="text-[#8898aa]">{os.table.terms}</dt>
                <dd className="m-0 text-right font-[700] text-[#0a2540]">{termsLine(row.quote)}</dd>
                <dt className="text-[#8898aa]">{os.table.nextStep}</dt>
                <dd className="m-0 text-right">{nextStepCell(row)}</dd>
              </dl>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
