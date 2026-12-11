"use client";

import { useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import LendyChecklist from "@/app/components/lender/LendyChecklist";

export default function InviteBorrowerPage() {
  const { t } = useSite();
  const inv = t.uiV13.invite;
  const [email, setEmail] = useState("");
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="max-w-[560px]">
      <LendyChecklist />
      <h1 className="text-[22px] font-extrabold text-ink">{inv.title}</h1>
      <form
        className="mt-4 rounded-xl border border-rule bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setNote(inv.soon);
        }}
      >
        <label className="block text-[12px] font-bold text-ink-2">
          {inv.email}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        <button type="submit" className="mt-3 rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">{inv.send}</button>
        {note && <p className="mt-3 text-[13px] text-amber" role="status">{note}</p>}
      </form>
    </div>
  );
}
