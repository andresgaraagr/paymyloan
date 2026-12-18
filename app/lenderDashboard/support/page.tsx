"use client";

import { useState } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import LendyChecklist from "@/app/components/lender/LendyChecklist";

export default function LenderSupportPage() {
  const { t } = useSite();
  const s = t.uiV13.support;
  const [topic, setTopic] = useState(s.topics[0]);
  const [body, setBody] = useState("");
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="max-w-[720px]">
      <LendyChecklist />
      <h1 className="text-[22px] font-extrabold text-ink">{s.title}</h1>
      <Link href="/lenderDashboard/ask-lendy" className="mt-2 inline-block text-[14px] font-bold text-accent">{s.askFirst}</Link>
      <form
        className="mt-4 rounded-xl border border-rule bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setNote(s.soon);
        }}
      >
        <label className="block text-[12px] font-bold text-ink-2">
          {s.topic}
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink">
            {s.topics.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="mt-3 block text-[12px] font-bold text-ink-2">
          {s.body}
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        <button type="submit" className="mt-3 rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">{s.submit}</button>
        {note && <p className="mt-3 text-[13px] text-amber" role="status">{note}</p>}
      </form>
    </div>
  );
}
