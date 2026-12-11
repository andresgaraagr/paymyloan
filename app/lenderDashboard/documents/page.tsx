"use client";

import { useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import LendyChecklist from "@/app/components/lender/LendyChecklist";

export default function LenderDocumentsPage() {
  const { t } = useSite();
  const d = t.uiV13.documents;
  const [label, setLabel] = useState("");
  const [names, setNames] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="max-w-[800px]">
      <LendyChecklist />
      <h1 className="text-[22px] font-extrabold text-ink">{d.title}</h1>
      <p className="mb-4 mt-1 text-[13px] text-ink-2">{d.sub}</p>
      <form
        className="rounded-xl border border-rule bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setNote(d.notSaved);
        }}
      >
        <label className="block text-[12px] font-bold text-ink-2">
          {d.label}
          <input value={label} onChange={(e) => setLabel(e.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        <label className="mt-3 block text-[12px] font-bold text-ink-2">
          {d.upload}
          <input type="file" multiple className="mt-1 block text-[13px]" onChange={(e) => setNames(Array.from(e.target.files ?? []).map((f) => f.name))} />
        </label>
        <button type="submit" className="mt-3 rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">{d.save}</button>
        {note && <p className="mt-3 text-[13px] text-amber" role="status">{note}{names.length ? ` (${names.join(", ")}${label ? ` · ${label}` : ""})` : ""}</p>}
      </form>
      <p className="mt-6 text-[13px] text-ink-3">{d.empty}</p>
    </div>
  );
}
