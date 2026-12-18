"use client";
import { useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api } from "@/app/lib/apiFetch";
import { apiErrorText } from "@/app/lib/liveCopy";
import { fmtCents, fmtDate } from "@/app/lib/affiliates";
import { formatMoney } from "@/app/lib/money";
import type { AdminOverview, AffiliateCommission, Paginated } from "@/app/types/api";
export function PlaceholderView() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.placeholder;
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-rule bg-surface-2 text-center">
      <div className="text-[13px] text-ink-3">{v.subtitle}</div>
    </div>
  );
}

async function loadPendingCommissions(): Promise<AffiliateCommission[]> {
  const all: AffiliateCommission[] = [];
  for (let page = 1; page <= 20; page++) {
    const data = await api<Paginated<AffiliateCommission>>(
      `${API_ROUTES.affiliates.adminCommissions}?status=PENDING&pageSize=100&page=${page}`,
    );
    const items = data.items || [];
    all.push(...items);
    if (page >= (data.totalPages || 1) || items.length === 0) break;
  }
  return all;
}

export function RevenueView() {
  const { t, lang } = useSite();
  const d = t.dashboardAdmin;
  const v = d.views.revenue;
  const r = t.uiV114.revenue;
  const rev = d.revenue;
  const [note, setNote] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [commissions, setCommissions] = useState<AffiliateCommission[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api<AdminOverview>(API_ROUTES.admin.overview);
        if (!cancelled) setOverview(data);
      } catch (e) {
        if (!cancelled) setError(apiErrorText(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
      try {
        const rows = await loadPendingCommissions();
        if (!cancelled) setCommissions(rows);
      } catch {
        if (!cancelled) setCommissions(null);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <div className="flex min-h-[320px] items-center justify-center text-[13px] text-ink-3">{d.loading}</div>;
  }
  if (error) {
    return <div className="flex min-h-[320px] items-center justify-center text-[13px] font-bold text-crit">{error}</div>;
  }

  const revenue = overview?.revenue;
  const dash = r.emptyValue;
  const pendingSum = commissions == null
    ? null
    : commissions.reduce((sum, c) => sum + (Number(c.amountCents) || 0), 0);
  const values = [
    formatMoney(revenue?.closingFees),
    revenue?.subscriptions == null ? dash : formatMoney(revenue.subscriptions),
    dash,
    dash,
    dash,
    pendingSum == null ? dash : fmtCents(pendingSum),
  ];
  const months = revenue?.last6Months || [];
  const maxMonth = Math.max(...months.map((m) => Number(m.total) || 0), 1);

  const exportCsv = () => {
    if (!commissions?.length) {
      setNote(r.csvEmpty);
      return;
    }
    const lines = ["createdAt,amountCents,currency,status,payableAt", ...commissions.map((c) =>
      [c.createdAt, c.amountCents, c.currency, c.status, c.payableAt || ""].join(","),
    )];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "comisiones-pendientes.csv";
    a.click();
    URL.revokeObjectURL(url);
    setNote(null);
  };

  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
      <p className="mb-4 text-[13px] text-ink-3">{v.subtitle}</p>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {r.kpis.map((label, i) => (
          <div key={label} className="rounded-xl border border-rule bg-surface p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-ink-3">{label}</div>
            <div className="mt-1 text-[22px] font-black text-ink">{values[i]}</div>
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-5 rounded-xl border border-rule bg-surface p-4">
        <Stat label={rev.closingFees} value={formatMoney(revenue?.closingFees)} />
        {revenue?.subscriptions != null && <Stat label={rev.subscriptions} value={formatMoney(revenue.subscriptions)} />}
        {revenue?.interestShare != null && <Stat label={rev.interestShare} value={formatMoney(revenue.interestShare)} />}
        {revenue?.affiliatePayouts != null && <Stat label={rev.affiliatePayouts} value={formatMoney(revenue.affiliatePayouts)} />}
        {revenue?.net != null && <Stat label={rev.netRevenue} value={formatMoney(revenue.net)} />}
      </div>
      <div className="mb-4 rounded-xl border border-rule bg-surface p-6">
        <div className="text-[14px] font-bold text-ink">{r.chart}</div>
        <p className="mt-1 text-[12px] text-ink-3">{r.chartCaption}</p>
        {months.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-3">{r.chartEmpty}</p>
        ) : (
          <div className="mt-4 flex h-[100px] items-end gap-2">
            {months.map((point, i) => {
              const h = Math.max((Number(point.total) / maxMonth) * 100, 8);
              const [yyyy, mm] = point.month.split("-");
              const label = new Date(Number(yyyy), Number(mm) - 1).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", { month: "short" });
              return (
                <div key={point.month} className="flex flex-1 flex-col items-center gap-1">
                  <div className={`w-full rounded-t-sm ${i === months.length - 1 ? "bg-accent/50" : "bg-accent"}`} style={{ height: `${h}px` }} />
                  <div className="text-[10px] capitalize text-ink-3">{label}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p className="mb-4 text-[13px] leading-relaxed text-ink-2">{r.net}</p>
      <h2 className="text-[14px] font-bold text-ink">{r.payouts}</h2>
      {!commissions?.length ? (
        <p className="mb-4 text-[13px] text-ink-3">{r.payoutsEmpty}</p>
      ) : (
        <div className="mb-4 overflow-x-auto rounded-xl border border-rule bg-surface">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-surface-2 text-[11px] uppercase tracking-wide text-ink-3">
              <tr>
                <th className="px-4 py-3">{r.tx}</th>
                <th className="px-4 py-3">{rev.affiliatePayouts}</th>
                <th className="px-4 py-3">{d.tables.status}</th>
              </tr>
            </thead>
            <tbody>
              {commissions.map((c) => (
                <tr key={c.id} className="border-t border-rule">
                  <td className="px-4 py-3">{fmtDate(c.createdAt, lang)}</td>
                  <td className="px-4 py-3 font-bold">{fmtCents(c.amountCents, c.currency)}</td>
                  <td className="px-4 py-3">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2 className="text-[14px] font-bold text-ink">{r.tx}</h2>
      <button type="button" onClick={exportCsv} className="mt-2 rounded-lg border border-rule px-3 py-2 text-[13px] font-bold text-ink">{r.csv}</button>
      {note && <p className="mt-2 text-[13px] text-amber">{note}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wide text-ink-3">{label}</div>
      <div className="mt-1 text-[15px] font-extrabold text-ink">{value}</div>
    </div>
  );
}

export function AffiliatesView() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.affiliates;
  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
      <p className="mb-6 text-[13px] text-ink-3">{v.subtitle}</p>
      <PlaceholderView />
    </div>
  );
}

export function PromoCodesView() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.promoCodes;
  const p = t.uiV114.promo;
  const [tab, setTab] = useState<keyof typeof p.tabs>("all");
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
          <p className="text-[13px] text-ink-3">{v.subtitle}</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">+ {p.create}</button>
      </div>
      {p.off && <p className="mb-4 rounded-lg border border-amber bg-amber-soft px-3 py-2 text-[13px] text-ink">{p.off}</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(p.tabs) as (keyof typeof p.tabs)[]).map((key) => (
          <button key={key} type="button" onClick={() => setTab(key)} className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${tab === key ? "bg-accent text-white" : "border border-rule text-ink-2"}`}>
            {p.tabs[key]}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-rule bg-surface">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-surface-2 text-[11px] uppercase tracking-wide text-ink-3">
            <tr>{[p.code, p.discount, p.applies, p.duration, p.redemptions, p.expires, p.status].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            <tr><td colSpan={7} className="px-4 py-10 text-center text-ink-3">{p.empty}</td></tr>
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-ink/50">
          <form className="h-full w-full max-w-[420px] overflow-y-auto bg-surface p-5" onSubmit={(e) => { e.preventDefault(); setNote(p.saveSoon); }}>
            <h2 className="mb-3 text-[18px] font-extrabold text-ink">{p.create}</h2>
            <label className="mb-3 block text-[12px] font-bold text-ink-2">{p.code}<input className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
            <label className="mb-3 block text-[12px] font-bold text-ink-2">{p.type}
              <select className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink">{p.types.map((type) => <option key={type}>{type}</option>)}</select>
            </label>
            {[p.amount, p.duration, p.applies, p.cap, p.perBorrower].map((label) => (
              <label key={label} className="mb-3 block text-[12px] font-bold text-ink-2">{label}<input className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
            ))}
            <label className="mb-2 flex items-center gap-2 text-[13px] text-ink"><input type="checkbox" /> {p.newOnly}</label>
            <label className="mb-3 flex items-center gap-2 text-[13px] text-ink"><input type="checkbox" /> {p.paused}</label>
            {note && <p className="mb-3 text-[13px] text-amber">{note}</p>}
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">{p.create}</button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-rule px-4 py-2 text-[13px] font-bold text-ink">{t.uiV114.catalog.cancel}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
