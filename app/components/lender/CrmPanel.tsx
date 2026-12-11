"use client";

import { useSite } from "@/app/components/layout/SiteShell";

export default function CrmPanel() {
  const { t } = useSite();
  const c = t.uiV15.crm;
  return (
    <section className="rounded-xl border border-dashed border-rule bg-surface p-4">
      <h2 className="text-[16px] font-extrabold text-ink">{c.title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {[c.permissions, c.activity, c.requests, c.pipeline].map((label) => (
          <div key={label} className="rounded-lg bg-surface-2 p-3">
            <div className="text-[13px] font-bold text-ink">{label}</div>
            <p className="mt-1 text-[12px] text-ink-3">{c.empty}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
