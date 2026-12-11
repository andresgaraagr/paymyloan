"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";
import { formatShortCurrency } from "./utils";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api } from "@/app/lib/apiFetch";
import type { Contract, Paginated } from "@/app/types/api";
import { apiErrorText } from "@/app/lib/liveCopy";

type Deal = Contract & { lenderCompany?: { companyName: string } };

// nextPaymentDueDate es el pago pendiente mas viejo: mismo criterio que daysPastDue de /admin/overview.
const daysPastDue = (due: string | null) =>
  due ? Math.max(0, Math.floor((Date.now() - new Date(due).getTime()) / 86_400_000)) : 0;

export function AllDealsView() {
  const { t, lang } = useSite();
  const d = t.dashboardAdmin;
  const v = d.views.allDeals;

  const [contracts, setContracts] = useState<Deal[]>([]);
  const [lenderId, setLenderId] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchContracts() {
      try {
        // Todas las páginas: el filtro por lender es local y no puede quedarse corto.
        const url = `${API_ROUTES.contracts.base}?pageSize=100`;
        const first = await api<Paginated<Deal>>(url);
        const rest = await Promise.all(Array.from({ length: first.totalPages - 1 }, (_, i) => api<Paginated<Deal>>(`${url}&page=${i + 2}`)));
        setContracts([first, ...rest].flatMap((page) => page.items));
      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchContracts();
  }, [d.errorFetch]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-[13px] text-ink-3">{d.loading || "Cargando..."}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-[13px] font-bold text-crit">{error}</div>
      </div>
    );
  }

  const lenders = [...new Map(contracts.map((c) => [c.lenderCompanyId, c.lenderCompany?.companyName ?? "N/A"]))].sort((x, y) => x[1].localeCompare(y[1]));
  const visible = lenderId ? contracts.filter((c) => c.lenderCompanyId === lenderId) : contracts;

  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
      <p className="mb-6 text-[13px] text-ink-3">{v.subtitle}</p>

      <label className="mb-4 flex flex-wrap items-center gap-2 text-[12px] font-bold text-ink-3">
        Lender
        <select value={lenderId} onChange={(e) => setLenderId(e.target.value)} className="rounded-lg border border-rule bg-surface px-3 py-2 text-[13px] font-medium text-ink">
          <option value="">{lang === "es" ? "Todos" : "All"}</option>
          {lenders.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>

      <div className="overflow-hidden rounded-[10px] border border-rule bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-2 text-[10px] font-bold uppercase tracking-[0.4px] text-ink-3">
              <tr>
                <th className="px-4 py-3">{d.tables.property}</th>
                <th className="px-4 py-3">Lender</th>
                <th className="px-4 py-3">{d.tables.loan}</th>
                <th className="px-4 py-3">{d.tables.status}</th>
                <th className="px-4 py-3">{d.tables.nextPayment}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule text-[12px] text-ink-2">
              {visible.length > 0 ? visible.map((deal) => (
                <tr key={deal.id} onClick={() => router.push(`/adminDashboard/deals/${deal.id}`)} className="cursor-pointer hover:bg-surface-2 transition-colors">
                  <td className="px-4 py-3 font-bold text-ink">
                    <Link href={`/adminDashboard/deals/${deal.id}`} onClick={(e) => e.stopPropagation()} className="hover:text-accent">{deal.property?.addressLine1 || "N/A"}</Link>
                  </td>
                  <td className="px-4 py-3">{deal.lenderCompany?.companyName ?? "N/A"}</td>
                  <td className="px-4 py-3">{formatShortCurrency(Number(deal.currentTerms?.principalAmount) || 0)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold ${deal.status === 'ACTIVE' ? 'bg-success-soft text-success' : deal.status === 'DELINQUENT' ? 'bg-crit-soft text-crit' : 'bg-surface-2 border border-rule-strong text-ink-3'}`}>
                      {deal.status === 'ACTIVE' ? d.tables.pillActive : deal.status === 'DELINQUENT' ? d.tables.pillLate.replace("{n}", String(daysPastDue(deal.nextPaymentDueDate))) : deal.status}
                    </span>
                  </td>
                  <td className={`px-4 py-3 ${deal.status === 'DELINQUENT' ? 'font-bold text-crit' : ''}`}>
                    {deal.status === 'DELINQUENT' ? 'Overdue' : (deal.nextPaymentDueDate ? new Date(deal.nextPaymentDueDate).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", { month: "short", day: "numeric" }) : "N/A")}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="p-6 text-center text-ink-3">{t.contractsList.empty}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}