"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";
import { formatDealNumber } from "@/app/lib/dealNumber";
import {
  fullRequestedSplit,
  fundedAmount,
  lenderReturn,
  parseMoney,
  usd,
  type Pct,
} from "./offerMath";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const PCTS: Pct[] = [70, 80, 90, 100, "custom"];

export type OfferDealInput = {
  id: string;
  purchase: number | null;
  rehab: number | null;
  requested: number | null;
  closingBudget: number | null;
  city: string | null;
  state: string | null;
  companies: { id: string; name: string; status?: string }[];
};

function numOrNull(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export default function OfferWorkspace({ deal }: { deal: OfferDealInput }) {
  const { t } = useSite();
  const o = t.uiV14.offer;
  const g = t.uiV14.gate;
  const v = t.uiV14.verify;
  const a = t.uiV14.anon;
  const [preset, setPreset] = useState<"full" | "purchase" | "custom">("custom");
  const [purchasePct, setPurchasePct] = useState<Pct>(90);
  const [rehabPct, setRehabPct] = useState<Pct>(100);
  const [purchaseCustom, setPurchaseCustom] = useState("");
  const [rehabCustom, setRehabCustom] = useState("");
  const [rate, setRate] = useState("12");
  const [points, setPoints] = useState("3");
  const [term, setTerm] = useState("9");
  const [funding, setFunding] = useState<"draws" | "close">("draws");
  const [dayCount, setDayCount] = useState("");
  const [timing, setTiming] = useState("");
  const [prepaid, setPrepaid] = useState("");
  const [payDay, setPayDay] = useState("");
  const [companyId, setCompanyId] = useState(deal.companies[0]?.id ?? "");
  const [gateOpen, setGateOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyState, setVerifyState] = useState<"idle" | "skipped" | "review">("idle");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [funds, setFunds] = useState("");
  const [statementDate, setStatementDate] = useState("");
  const [pofFile, setPofFile] = useState("");
  const [entityFiles, setEntityFiles] = useState("");
  const [showSecondary, setShowSecondary] = useState(false);

  const split = fullRequestedSplit(deal.purchase, deal.rehab, deal.requested);
  const purchaseFunded =
    preset === "full" ? split.purchase : preset === "purchase" ? deal.purchase : fundedAmount(deal.purchase, purchasePct, purchaseCustom);
  const rehabFunded = preset === "full" ? split.rehab : preset === "purchase" ? 0 : fundedAmount(deal.rehab, rehabPct, rehabCustom);

  const math = useMemo(
    () =>
      lenderReturn({
        purchaseFunded,
        rehabFunded,
        ratePct: numOrNull(rate),
        pointsPct: numOrNull(points),
        termMonths: numOrNull(term),
        purchasePrice: deal.purchase,
        closingBudget: deal.closingBudget,
      }),
    [purchaseFunded, rehabFunded, rate, points, term, deal.purchase, deal.closingBudget],
  );

  const show = (n: number | null) => (n == null ? t.uiV14.deck.notSupplied : usd(n));

  const loggedIn = typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"));
  const fundsNum = parseMoney(funds);
  const shortFunds = fundsNum != null && math.principal != null && fundsNum < math.principal;

  const send = async () => {
    setError(null);
    setNotice(null);
    if (!loggedIn || !companyId) {
      setGateOpen(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${BASE_URL}/api/marketplace/loan-requests/${deal.id}/quotes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          lenderCompanyId: companyId,
          structure: "INTEREST_ONLY",
          principalAmount: math.principal != null ? Math.round(math.principal) : undefined,
          interestRate: numOrNull(rate) ?? undefined,
          amortizationTermMonths: numOrNull(term) ?? undefined,
          message: "",
        }),
      });
      await throwIfNotOk(res);
      setNotice(o.sent);
      setVerifyOpen(true);
      setVerifyState("idle");
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err, { generic: o.sendError }));
    } finally {
      setBusy(false);
    }
  };

  const where = [deal.city, deal.state].filter(Boolean).join(", ");

  return (
    <div className="mx-auto max-w-[1100px]">
      <Link href={`/lenderDashboard/browse-deals/${deal.id}`} className="mb-4 inline-block text-[13px] font-semibold text-accent no-underline">
        ← {o.back}
      </Link>
      <h1 className="text-[26px] font-black tracking-tight text-ink">{a.addressHidden}</h1>
      <p className="mb-1 text-[13px] text-ink-3">{where}</p>
      <p className="mb-4 text-[12px] text-ink-3">{a.dealNo} {formatDealNumber(deal.id)}</p>
      {verifyState !== "idle" && (
        <div className="mb-4 rounded-lg border border-amber bg-amber-soft px-4 py-3 text-[13px] text-ink">
          <div className="font-bold">{verifyState === "review" ? v.inReview : v.skipped}</div>
          <button type="button" className="mt-2 font-semibold text-accent" onClick={() => setVerifyOpen(true)}>{v.title}</button>
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-rule bg-surface">
          <h2 className="bg-accent px-4 py-2 text-[14px] font-bold text-white">{o.requestTitle}</h2>
          <dl className="grid grid-cols-2 gap-3 p-4 text-[13px]">
            <div><dt className="text-ink-3">{o.purchase}</dt><dd className="font-bold text-ink">{show(deal.purchase)}</dd></div>
            <div><dt className="text-ink-3">{o.rehab}</dt><dd className="font-bold text-ink">{show(deal.rehab)}</dd></div>
            <div className="col-span-2"><dt className="text-ink-3">{o.full}</dt><dd className="font-bold text-ink">{show(deal.requested)}</dd></div>
          </dl>
        </section>

        <section className="overflow-hidden rounded-xl border border-rule bg-surface lg:row-span-2">
          <h2 className="border-b border-rule px-4 py-3 text-[16px] font-extrabold text-ink">{o.offerTitle}</h2>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap gap-2">
              {(["full", "purchase", "custom"] as const).map((key) => (
                <button key={key} type="button" onClick={() => setPreset(key)} className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${preset === key ? "bg-accent text-white" : "border border-rule text-ink-2"}`}>
                  {key === "full" ? o.full : key === "purchase" ? o.purchaseOnly : o.custom}
                </button>
              ))}
            </div>
            {preset === "custom" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <PctRow label={o.purchase} pct={purchasePct} setPct={setPurchasePct} custom={purchaseCustom} setCustom={setPurchaseCustom} customLabel={o.custom} />
                <PctRow label={o.rehab} pct={rehabPct} setPct={setRehabPct} custom={rehabCustom} setCustom={setRehabCustom} customLabel={o.custom} />
              </div>
            )}
            <label className="text-[12px] font-bold text-ink-2">{o.rate}
              <input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[12px] font-bold text-ink-2">{o.points}
                <input value={points} onChange={(e) => setPoints(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink" />
              </label>
              <label className="text-[12px] font-bold text-ink-2">{o.term}
                <input value={term} onChange={(e) => setTerm(e.target.value)} inputMode="numeric" className="mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink" />
              </label>
            </div>
            <p className="text-[12px] text-ink-3">{o.principal}: <strong className="text-ink">{show(math.principal)}</strong>. {o.noClosing}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setFunding("draws")} className={`rounded-lg px-3 py-2 text-[12px] font-bold ${funding === "draws" ? "bg-brand-dark text-white" : "border border-rule text-ink-2"}`}>{o.draws}</button>
              <button type="button" onClick={() => setFunding("close")} className={`rounded-lg px-3 py-2 text-[12px] font-bold ${funding === "close" ? "bg-brand-dark text-white" : "border border-rule text-ink-2"}`}>{o.atClose}</button>
            </div>
            <InterestTerms o={o} dayCount={dayCount} setDayCount={setDayCount} timing={timing} setTiming={setTiming} prepaid={prepaid} setPrepaid={setPrepaid} payDay={payDay} setPayDay={setPayDay} />
            {deal.companies.length > 0 && (
              <label className="text-[12px] font-bold text-ink-2">
                {g.entity}
                <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink">
                  {deal.companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}{c.status && c.status !== "ACTIVE" ? ` · ${c.status}` : ""}</option>
                  ))}
                </select>
              </label>
            )}
            <p className="text-[12px] text-ink-3">{t.uiV14.deck.verifiedLoans}. {t.uiV14.deck.verifiedLoansNote}</p>
            {error && <p className="text-[13px] font-semibold text-crit" role="alert">{error}</p>}
            {notice && <p className="text-[13px] font-semibold text-success" role="status">{notice}</p>}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setNotice(o.letterSoon)} className="rounded-lg border border-rule px-4 py-3 text-center text-[14px] font-bold text-ink">{o.generate}</button>
              <button type="button" disabled={busy} onClick={send} className="rounded-lg bg-accent px-4 py-3 text-[14px] font-bold text-white disabled:opacity-60">
                {busy ? o.sending : o.send}
              </button>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-rule bg-surface">
          <h2 className="bg-accent px-4 py-2 text-[14px] font-bold text-white">{o.fundsTitle}</h2>
          <dl className="flex flex-col gap-2 p-4 text-[13px]">
            <Row label={o.down} value={show(math.down)} />
            <Row label={o.pointsOnce} value={show(math.points)} />
            <Row label={o.closingBudget} value={deal.closingBudget == null ? t.uiV14.deck.notSupplied : usd(deal.closingBudget)} />
            <Row label={o.fundsTitle} value={math.cashComplete || deal.closingBudget == null ? show(math.cash) : show(math.cash)} />
          </dl>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-rule bg-surface p-4">
        <h2 className="mb-3 text-[16px] font-extrabold text-ink">{o.returnTitle}</h2>
        <div className="grid grid-cols-2 gap-3 text-[13px] sm:grid-cols-3">
          <div><div className="text-ink-3">{o.principal}</div><div className="text-[18px] font-black text-ink">{show(math.principal)}</div></div>
          <div><div className="text-ink-3">{o.earns}</div><div className="text-[18px] font-black text-accent">{show(math.earns)}</div></div>
          <div><div className="text-ink-3">{o.payment}</div><div className="text-[18px] font-black text-ink">{show(math.payment)}</div></div>
          <div><div className="text-ink-3">{o.interest}</div><div className="font-bold text-ink">{show(math.interest)}</div></div>
          <div><div className="text-ink-3">{o.points}</div><div className="font-bold text-ink">{show(math.points)}</div></div>
        </div>
      </section>

      {math.principal != null && (
        <aside className="mt-4 rounded-xl border border-rule bg-surface-2 p-4">
          <h2 className="mb-2 text-[13px] font-bold text-ink">{v.borrowerSees}</h2>
          <p className="text-[13px] text-ink-2">{a.borrower} · {show(math.principal)} · {rate || "—"}% · {term || "—"} {o.term} · {points || "—"} {o.points}</p>
          <p className="mt-2 inline-block rounded-full bg-amber-soft px-3 py-1 text-[12px] font-bold text-amber">{v.pendingBadge}</p>
        </aside>
      )}

      {gateOpen && (
        <LenderGate
          onClose={() => setGateOpen(false)}
          copy={g}
        />
      )}
      {verifyOpen && (
        <GetVerified
          copy={v}
          funds={funds}
          setFunds={setFunds}
          statementDate={statementDate}
          setStatementDate={setStatementDate}
          pofFile={pofFile}
          setPofFile={setPofFile}
          entityFiles={entityFiles}
          setEntityFiles={setEntityFiles}
          shortFunds={shortFunds}
          showSecondary={showSecondary}
          setShowSecondary={setShowSecondary}
          onSkip={() => { setVerifyState("skipped"); setVerifyOpen(false); }}
          onSubmit={() => { setVerifyState("review"); setVerifyOpen(false); setNotice(v.notUploaded); }}
        />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink-3">{label}</dt>
      <dd className="font-bold text-ink">{value}</dd>
    </div>
  );
}

function PctRow({ label, pct, setPct, custom, setCustom, customLabel }: {
  label: string; pct: Pct; setPct: (p: Pct) => void; custom: string; setCustom: (v: string) => void; customLabel: string;
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-[12px] font-bold text-ink-2">{label}</legend>
      <div className="flex flex-wrap gap-1">
        {PCTS.map((p) => (
          <button key={String(p)} type="button" onClick={() => setPct(p)} className={`rounded-md px-2 py-1 text-[12px] font-bold ${pct === p ? "bg-accent text-white" : "border border-rule text-ink-2"}`}>
            {p === "custom" ? customLabel : `${p}%`}
          </button>
        ))}
      </div>
      {pct === "custom" && (
        <input value={custom} onChange={(e) => setCustom(e.target.value)} inputMode="decimal" className="mt-2 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink" />
      )}
    </fieldset>
  );
}

function InterestTerms({ o, dayCount, setDayCount, timing, setTiming, prepaid, setPrepaid, payDay, setPayDay }: {
  o: { dayCount: string; dayCountHint: string; dayCountOptions: { unset: string; actual: string; thirty: string }; timing: string; timingOptions: { unset: string; advance: string; arrears: string }; prepaid: string; payDay: string; notSaved: string };
  dayCount: string; setDayCount: (v: string) => void; timing: string; setTiming: (v: string) => void; prepaid: string; setPrepaid: (v: string) => void; payDay: string; setPayDay: (v: string) => void;
}) {
  const field = "mt-1 w-full rounded-lg border border-rule bg-bg px-3 py-2 text-[14px] text-ink";
  return (
    <div className="rounded-lg border border-dashed border-rule p-3">
      {o.notSaved && <p className="mb-2 text-[12px] text-ink-3">{o.notSaved}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[12px] font-bold text-ink-2">{o.dayCount}
          <select value={dayCount} onChange={(e) => setDayCount(e.target.value)} className={field}>
            <option value="">{o.dayCountOptions.unset}</option>
            <option value="actual365">{o.dayCountOptions.actual}</option>
            <option value="30_360">{o.dayCountOptions.thirty}</option>
          </select>
          {o.dayCountHint && <span className="mt-1 block font-normal text-ink-3">{o.dayCountHint}</span>}
        </label>
        <label className="text-[12px] font-bold text-ink-2">{o.timing}
          <select value={timing} onChange={(e) => setTiming(e.target.value)} className={field}>
            <option value="">{o.timingOptions.unset}</option>
            <option value="advance">{o.timingOptions.advance}</option>
            <option value="arrears">{o.timingOptions.arrears}</option>
          </select>
        </label>
        <label className="text-[12px] font-bold text-ink-2">{o.prepaid}
          <input value={prepaid} onChange={(e) => setPrepaid(e.target.value)} className={field} />
        </label>
        <label className="text-[12px] font-bold text-ink-2">{o.payDay}
          <input value={payDay} onChange={(e) => setPayDay(e.target.value)} className={field} />
        </label>
      </div>
    </div>
  );
}

function LenderGate({ onClose, copy }: { onClose: () => void; copy: {
  title: string; entity: string; phone: string; email: string; create: string; preview: string;
  needEntity: string; needPhone: string; needEmail: string; soon: string; fullSignup: string;
} }) {
  const [entity, setEntity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const [soon, setSoon] = useState(false);
  const submit = () => {
    const next: string[] = [];
    if (!entity.trim()) next.push(copy.needEntity);
    if (phone.replace(/\D/g, "").length !== 10) next.push(copy.needPhone);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.push(copy.needEmail);
    setProblems(next);
    setSoon(next.length === 0);
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/70 p-4 sm:items-center">
      <div className="w-full max-w-[440px] rounded-2xl bg-surface p-5 shadow-card" role="dialog" aria-modal="true" aria-labelledby="lender-gate-title">
        <h2 id="lender-gate-title" className="mb-3 text-[18px] font-extrabold text-ink">{copy.title}</h2>
        <label className="mb-2 block text-[12px] font-bold text-ink-2">{copy.entity}
          <input value={entity} onChange={(e) => setEntity(e.target.value)} className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        <label className="mb-2 block text-[12px] font-bold text-ink-2">{copy.phone}
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        <label className="mb-3 block text-[12px] font-bold text-ink-2">{copy.email}
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </label>
        {problems.length > 0 && <ul className="mb-3 list-disc pl-5 text-[13px] text-crit">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        {soon && <p className="mb-3 text-[13px] text-ink-2" role="status">{copy.soon}</p>}
        <div className="flex flex-col gap-2">
          <button type="button" onClick={submit} className="rounded-lg bg-accent py-3 text-[15px] font-bold text-white">{copy.create}</button>
          <Link href="/signup?role=lender" className="text-center text-[13px] font-semibold text-accent">{copy.fullSignup}</Link>
          <button type="button" onClick={onClose} className="text-[13px] font-semibold text-ink-3">{copy.preview}</button>
        </div>
      </div>
    </div>
  );
}

function GetVerified(props: {
  copy: {
    title: string; intro: string; pof: string; funds: string; statementDate: string; statementHint: string; file: string;
    covers: string; short: string; entityDocs: string; entityHint: string; optional: string; contact: string; lenderType: string;
    mailing: string; secondary: string; secondaryNote: string; skip: string; submit: string; notUploaded: string;
  };
  funds: string; setFunds: (v: string) => void; statementDate: string; setStatementDate: (v: string) => void;
  pofFile: string; setPofFile: (v: string) => void; entityFiles: string; setEntityFiles: (v: string) => void;
  shortFunds: boolean; showSecondary: boolean; setShowSecondary: (v: boolean) => void;
  onSkip: () => void; onSubmit: () => void;
}) {
  const c = props.copy;
  const field = "mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink";
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center overflow-y-auto bg-ink/70 p-4 sm:items-center">
      <div className="my-4 w-full max-w-[560px] rounded-2xl bg-surface p-5 shadow-card" role="dialog" aria-modal="true" aria-labelledby="verify-title">
        <h2 id="verify-title" className="text-[18px] font-extrabold text-ink">{c.title}</h2>
        <p className="mb-4 mt-1 text-[13px] text-ink-2">{c.intro}</p>
        <h3 className="text-[14px] font-bold text-ink">{c.pof}</h3>
        <label className="mt-2 block text-[12px] font-bold text-ink-2">{c.funds}
          <input value={props.funds} onChange={(e) => props.setFunds(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label className="mt-2 block text-[12px] font-bold text-ink-2">{c.statementDate}
          <input type="date" value={props.statementDate} onChange={(e) => props.setStatementDate(e.target.value)} className={field} />
          <span className="mt-1 block font-normal text-ink-3">{c.statementHint}</span>
        </label>
        <label className="mt-2 block text-[12px] font-bold text-ink-2">{c.file}
          <input type="file" accept="image/*,.pdf" onChange={(e) => props.setPofFile(e.target.files?.[0]?.name ?? "")} className="mt-1 block text-[13px]" />
        </label>
        {props.funds && <p className={`mt-2 text-[13px] font-semibold ${props.shortFunds ? "text-amber" : "text-success"}`}>{props.shortFunds ? c.short : c.covers}</p>}
        <h3 className="mt-4 text-[14px] font-bold text-ink">{c.entityDocs}</h3>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-3">{c.entityHint}</p>
        <input type="file" multiple onChange={(e) => props.setEntityFiles(Array.from(e.target.files ?? []).map((f) => f.name).join(", "))} className="mt-2 block text-[13px]" />
        <h3 className="mt-4 text-[14px] font-bold text-ink">{c.optional}</h3>
        <div className="mt-2 grid gap-2">
          <input placeholder={c.contact} className="rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
          <input placeholder={c.lenderType} className="rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
          <input placeholder={c.mailing} className="rounded-lg border border-rule px-3 py-2 text-[14px] text-ink" />
        </div>
        <button type="button" className="mt-2 text-[13px] font-semibold text-accent" onClick={() => props.setShowSecondary(!props.showSecondary)}>{c.secondary}</button>
        {props.showSecondary && c.secondaryNote && <p className="mt-1 text-[12px] text-ink-3">{c.secondaryNote}</p>}
        <p className="mt-3 text-[12px] text-ink-3">{c.notUploaded}{props.pofFile || props.entityFiles ? ` (${[props.pofFile, props.entityFiles].filter(Boolean).join(", ")})` : ""}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={props.onSkip} className="flex-1 rounded-lg border border-rule py-3 text-[14px] font-bold text-ink">{c.skip}</button>
          <button type="button" onClick={props.onSubmit} className="flex-1 rounded-lg bg-accent py-3 text-[14px] font-bold text-white">{c.submit}</button>
        </div>
      </div>
    </div>
  );
}
