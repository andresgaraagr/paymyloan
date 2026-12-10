"use client";
import { useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
export function PlaceholderView() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.placeholder;
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-rule bg-surface-2 text-center">
      <div className="text-[13px] text-ink-3">{v.subtitle}</div>
    </div>
  );
}

export function RevenueView() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.revenue;
  const r = t.uiV114.revenue;
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
      <p className="mb-4 text-[13px] text-ink-3">{v.subtitle}</p>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {r.kpis.map((label) => (
          <div key={label} className="rounded-xl border border-rule bg-surface p-4">
            <div className="text-[11px] font-bold uppercase tracking-wide text-ink-3">{label}</div>
            <div className="mt-1 text-[22px] font-black text-ink">{r.emptyValue}</div>
          </div>
        ))}
      </div>
      <div className="mb-4 rounded-xl border border-dashed border-rule bg-surface p-6">
        <div className="text-[14px] font-bold text-ink">{r.chart}</div>
        <p className="mt-2 text-[13px] text-ink-3">{r.chartEmpty}</p>
      </div>
      <p className="mb-4 text-[13px] leading-relaxed text-ink-2">{r.net}</p>
      <h2 className="text-[14px] font-bold text-ink">{r.payouts}</h2>
      <p className="mb-4 text-[13px] text-ink-3">{r.payoutsEmpty}</p>
      <h2 className="text-[14px] font-bold text-ink">{r.tx}</h2>
      <button type="button" onClick={() => setNote(r.csvEmpty)} className="mt-2 rounded-lg border border-rule px-3 py-2 text-[13px] font-bold text-ink">{r.csv}</button>
      {note && <p className="mt-2 text-[13px] text-amber">{note}</p>}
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
      <p className="mb-4 rounded-lg border border-amber bg-amber-soft px-3 py-2 text-[13px] text-ink">{p.off}</p>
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
