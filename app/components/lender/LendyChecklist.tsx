"use client";

import { useSite } from "@/app/components/layout/SiteShell";

export default function LendyChecklist() {
  const { t } = useSite();
  const c = t.uiV13;
  return (
    <aside className="mb-4 rounded-xl border border-rule bg-accent-soft p-4">
      <div className="mb-2 text-[13px] font-extrabold text-ink">{c.lendyTitle}</div>
      <ul className="flex flex-col gap-1 text-[13px] text-ink-2">
        {c.lendyItems.map((item) => (
          <li key={item} className="flex gap-2"><span aria-hidden>🐾</span><span>{item}</span></li>
        ))}
      </ul>
    </aside>
  );
}
