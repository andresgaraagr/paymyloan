"use client";

import { useSite } from "@/app/components/layout/SiteShell";
import LendyChecklist from "@/app/components/lender/LendyChecklist";

export default function AskLendyPage() {
  const { t } = useSite();
  const f = t.uiV13.faq;
  return (
    <div className="max-w-[720px]">
      <LendyChecklist />
      <h1 className="text-[22px] font-extrabold text-ink">{f.title}</h1>
      <p className="mt-1 text-[13px] text-ink-2">{f.sub}</p>
      <p className="mt-3 rounded-lg border border-dashed border-rule px-3 py-2 text-[13px] text-ink-3">{f.chat}</p>
      <div className="mt-4 flex flex-col gap-3">
        {f.items.map((item) => (
          <details key={item.q} className="rounded-xl border border-rule bg-surface p-4">
            <summary className="cursor-pointer text-[14px] font-bold text-ink">{item.q}</summary>
            <p className="mt-2 text-[13px] text-ink-2">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
