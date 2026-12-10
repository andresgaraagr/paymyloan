"use client";

import { useSite } from "@/app/components/layout/SiteShell";

export default function VaultPanel() {
  const { t } = useSite();
  const v = t.uiV15.vault;
  return (
    <section className="mb-8 rounded-xl border border-rule bg-surface p-5">
      <h2 className="text-[18px] font-extrabold text-ink">{v.title}</h2>
      <p className="mt-1 text-[13px] text-ink-2">{v.sub}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {v.slots.map((slot) => (
          <article key={slot.id} className="rounded-lg border border-rule bg-surface-2 p-3">
            <div className="text-[14px] font-bold text-ink">{slot.name}</div>
            <div className="mt-1 text-[12px] text-ink-3">{v.empty}</div>
            <label className="mt-2 block text-[11px] font-bold text-ink-3">
              {v.expires}
              <input type="date" disabled className="mt-1 w-full rounded-md border border-rule bg-surface px-2 py-1 text-[13px]" />
            </label>
          </article>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-ink-3">{v.stale}</p>
      <div className="mt-4 rounded-lg border border-amber bg-amber-soft p-3">
        <div className="text-[13px] font-bold text-ink">{v.pendingTitle}</div>
        <p className="mt-1 text-[13px] text-ink-2">{v.pending}</p>
      </div>
      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-[13px] font-bold text-ink">{v.readiness}</span>
        <span className="text-[20px] font-black text-ink">{v.readinessEmpty}</span>
      </div>
      <p className="mt-1 text-[12px] text-ink-3">{v.gate}</p>
      <div className="mt-4 text-[13px] text-ink-2">
        <div className="font-bold text-ink">{v.vom}</div>
        <div className="mt-2 font-bold text-ink">{v.plaid}</div>
        <p className="mt-1 text-[12px] text-ink-3">{v.notBuilt}</p>
      </div>
    </section>
  );
}
