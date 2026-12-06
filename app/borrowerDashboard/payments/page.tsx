"use client";

import { useState, useEffect } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch } from "@/app/lib/apiFetch";

// Vista de solo lectura: el pago lo registra el lender (no hay proveedor de pagos entre las partes).
export default function ManagePaymentsPage() {
  const { t, lang } = useSite();
  const mp = t.managePayments;
  const isEs = lang === "es";

  const [contracts, setContracts] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<Record<string, any[]>>({});
  const [activeId, setActiveId] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch(API_ROUTES.contracts.base);
        const json = await res.json();
        if (!res.ok || !json.success) return;
        const active = json.data.items.filter((c: any) => c.status === "ACTIVE" || c.status === "DELINQUENT");
        setContracts(active);
        const results = await Promise.all(
          active.map((c: any) => apiFetch(API_ROUTES.contracts.schedule(c.id)).then(r => r.json()).catch(() => null))
        );
        const map: Record<string, any[]> = {};
        active.forEach((c: any, i: number) => { if (results[i]?.success) map[c.id] = results[i].data || []; });
        setSchedules(map);
      } catch (error) {
        console.error("Error fetching payments", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const formatCurrency = (val: any) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val) || 0);

  const formatDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString(isEs ? "es-MX" : "en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "N/A";

  const statusStyle = (s: string) => {
    s = (s || "").toUpperCase();
    if (s === "PAID") return "bg-green-100 text-green-700";
    if (s === "LATE" || s === "DELINQUENT") return "bg-red-100 text-red-600";
    if (s === "PENDING" || s === "PARTIALLY_PAID") return "bg-amber-soft text-amber";
    return "bg-surface-2 text-ink-3";
  };

  const shown = activeId === "ALL" ? contracts : contracts.filter(c => c.id === activeId);
  const rows = shown
    .flatMap(c => (schedules[c.id] || []).map(r => ({ ...r, contract: c })))
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const principal = shown.reduce((s, c) => s + Number(c.currentTerms?.principalAmount || 0), 0);
  const monthly = shown.reduce((s, c) => s + Number(c.currentTerms?.calculatedMonthlyPayment || 0), 0);

  const chip = (active: boolean) =>
    `rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${active ? "border-accent text-accent bg-surface-2" : "border-rule bg-surface text-ink-2 hover:bg-surface-2"}`;

  return (
    <div className="w-full animate-in fade-in duration-300">
      <header className="mb-8">
        <h1 className="text-[32px] font-black tracking-tight text-ink">{mp.title}</h1>
        <p className="text-ink-2 mt-1">{mp.subtitle}</p>
      </header>

      {isLoading ? (
        <div className="p-10 text-center text-ink-3">{isEs ? "Cargando pagos..." : "Loading payments..."}</div>
      ) : contracts.length === 0 ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center text-ink-3">
          {isEs ? "No tienes préstamos activos." : "No active loans found."}
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            <button onClick={() => setActiveId("ALL")} className={chip(activeId === "ALL")}>
              {isEs ? "Todos los contratos" : "All contracts"}
            </button>
            {contracts.map(c => (
              <button key={c.id} onClick={() => setActiveId(c.id)} className={chip(activeId === c.id)}>
                {c.property?.addressLine1 || "—"} - {formatCurrency(c.currentTerms?.principalAmount)}
              </button>
            ))}
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-rule bg-surface p-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-3 mb-1">{isEs ? "Capital" : "Principal"}</div>
              <div className="text-xl font-black text-ink">{formatCurrency(principal)}</div>
            </div>
            <div className="rounded-xl border border-rule bg-surface p-4">
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-3 mb-1">{isEs ? "Pago mensual" : "Monthly payment"}</div>
              <div className="text-xl font-black text-accent">{formatCurrency(monthly)}</div>
            </div>
          </div>

          <div className="rounded-xl border border-rule bg-surface shadow-sm overflow-hidden">
            <div className="p-6 border-b border-rule bg-surface-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-ink-3">{mp.upcomingTitle}</h2>
              <p className="text-xs text-ink-3 mt-1">
                {isEs ? "Los pagos son registrados por tu prestamista." : "Payments are recorded by your lender."}
              </p>
            </div>
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-rule bg-bg">
                <tr>
                  <th className="px-6 py-4 font-bold text-ink-3">#</th>
                  <th className="px-6 py-4 font-bold text-ink-3">{isEs ? "Propiedad" : "Property"}</th>
                  <th className="px-6 py-4 font-bold text-ink-3">{isEs ? "Vencimiento" : "Due date"}</th>
                  <th className="px-6 py-4 font-bold text-ink-3">{isEs ? "Estado" : "Status"}</th>
                  <th className="px-6 py-4 font-bold text-ink-3 text-right">{isEs ? "Monto" : "Amount"}</th>
                </tr>
              </thead>
              <tbody className="text-ink-2 divide-y divide-rule bg-surface">
                {rows.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-ink-3">{isEs ? "No hay cuotas programadas." : "No scheduled payments."}</td></tr>
                ) : rows.map(r => (
                  <tr key={`${r.contract.id}-${r.id}`} className="hover:bg-surface-2 transition-colors">
                    <td className="px-6 py-4">{r.sequenceNumber}</td>
                    <td className="px-6 py-4 font-bold text-ink">{r.contract.property?.addressLine1 || "N/A"}</td>
                    <td className="px-6 py-4">{formatDate(r.dueDate)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${statusStyle(r.status)}`}>{r.status}</span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-accent text-right">{formatCurrency(r.totalDue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
