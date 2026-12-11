"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";

type GuideId = "borrower" | "lender" | "affiliate";

function EbookForm() {
  const { t } = useSite();
  const e = t.uiV16;
  const [picked, setPicked] = useState<GuideId[]>([]);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sms, setSms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const toggle = (id: GuideId) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (picked.length === 0) {
      setError(e.needOne);
      return;
    }
    setError(null);
    // El lead no se guarda: no hay tabla ni envío. No se usa window.__ebookLead.
    setSent(true);
  };

  const selected = e.guides.filter((g) => picked.includes(g.id as GuideId));
  const lenderPicked = picked.includes("lender");

  if (sent) {
    return (
      <div className="rounded-xl border border-rule bg-surface p-6">
        <h2 className="text-[22px] font-extrabold text-ink">{e.successTitle.replace("{first}", first || "—")}</h2>
        <p className="mt-2 text-[14px] text-ink-2">{e.successBody.replace("{email}", email)}</p>
        <ul className="mt-4 flex flex-col gap-2">
          {selected.map((g) => (
            <li key={g.id} className="rounded-lg bg-surface-2 px-3 py-2 text-[14px] font-semibold text-ink">{g.title}</li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-ink-3">{e.spam}</p>
        <button type="button" className="mt-3 text-[13px] font-semibold text-accent" onClick={() => setSent(false)}>{e.back}</button>
        <div className="mt-6 border-t border-rule pt-4">
          {lenderPicked ? (
            <Link href="/signup?role=lender" className="inline-block rounded-lg bg-accent px-4 py-3 text-[14px] font-bold text-white no-underline">{e.accountLender}</Link>
          ) : (
            <>
              <p className="text-[15px] font-bold text-ink">{e.accountAsk}</p>
              <p className="mt-1 text-[13px] text-ink-2">{e.accountSub}</p>
              <Link href="/signup" className="mt-3 inline-block rounded-lg bg-accent px-4 py-3 text-[14px] font-bold text-white no-underline">{e.accountGo}</Link>
            </>
          )}
          <p className="mt-3 text-[12px] text-ink-3">{e.accountThanks}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-rule bg-surface p-6" noValidate>
      <p className="mb-3 text-[14px] font-semibold text-ink">{e.pick}</p>
      <div className="mb-4 flex flex-col gap-2">
        {e.guides.map((g) => (
          <label key={g.id} className="flex cursor-pointer gap-3 rounded-lg border border-rule p-3">
            <input type="checkbox" checked={picked.includes(g.id as GuideId)} onChange={() => toggle(g.id as GuideId)} className="mt-1 accent-accent" />
            <span>
              <span className="block text-[14px] font-bold text-ink">{g.role}: {g.title}</span>
              <span className="text-[13px] text-ink-2">{g.line}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="mb-4 text-[13px] text-ink-3">{e.free}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[12px] font-bold text-ink-2">{e.first}<input required value={first} onChange={(ev) => setFirst(ev.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
        <label className="text-[12px] font-bold text-ink-2">{e.last}<input required value={last} onChange={(ev) => setLast(ev.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
        <label className="text-[12px] font-bold text-ink-2">{e.email}<input required type="email" value={email} onChange={(ev) => setEmail(ev.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
        <label className="text-[12px] font-bold text-ink-2">{e.phone}<input required value={phone} onChange={(ev) => setPhone(ev.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" /></label>
      </div>
      <label className="mt-3 flex items-start gap-2 text-[13px] text-ink-2">
        <input type="checkbox" checked={sms} onChange={(ev) => setSms(ev.target.checked)} className="mt-1 accent-accent" />
        {e.sms}
      </label>
      {error && <p className="mt-3 text-[13px] font-semibold text-crit" role="alert">{error}</p>}
      <button type="submit" className="mt-4 w-full rounded-lg bg-accent py-3 text-[15px] font-bold text-white sm:w-auto sm:px-6">
        {picked.length > 1 ? e.sendMany : e.sendOne}
      </button>
    </form>
  );
}

export default function EbookPage() {
  return (
    <SiteShell isMinimal>
      <EbookBody />
    </SiteShell>
  );
}

function EbookBody() {
  const { t } = useSite();
  const e = t.uiV16;
  return (
    <main className="mx-auto max-w-[760px] px-4 py-10">
      <p className="mb-4 rounded-lg bg-amber-soft px-3 py-2 text-[12px] font-semibold text-amber">{e.draft}</p>
      <p className="text-[13px] text-ink-3">{e.eyebrow}</p>
      <p className="mt-6 text-[12px] font-bold uppercase tracking-wide text-accent">{e.before}</p>
      <h1 className="mt-2 text-[32px] font-black leading-tight tracking-tight text-ink sm:text-[40px]">{e.title}</h1>
      <p className="mt-3 text-[16px] text-ink-2">{e.lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {e.problems.map((item) => (
          <li key={item} className="flex items-center gap-2 rounded-lg border border-rule bg-surface px-3 py-2 text-[14px] font-semibold text-ink">
            <span aria-hidden>👊</span>{item}
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <EbookForm />
      </div>
      <p className="mt-6 text-[12px] text-ink-3">{e.disclaimer}</p>
      <Link href="/aviso-de-privacidad" className="mt-2 inline-block text-[13px] font-semibold text-accent">{e.privacy}</Link>
    </main>
  );
}
