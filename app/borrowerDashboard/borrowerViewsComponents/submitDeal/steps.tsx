"use client";

// Pasos 1–5 del Deal Analyzer (handoff UI-02 v1.4, screens 01–05). Solo presentación:
// el estado (DealDraft), la validación y el envío viven en SubmitDealView.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import type { SuggestedCompsResult } from "./suggestedComps";
import type { dealAnalyzer } from "@/content/es/dealAnalyzer";
import { exitCosts } from "@/app/lib/exitStrategy";
import { BandCard, PlainCard } from "./AnalyzerChrome";
import { Field, FieldError, MoneyInput, ChoiceButton, INPUT, SELECT, HELP, LABEL, SMALL_BTN, fmtMoney, fmtNum, fill } from "./fields";
import {
  STATUSES, PLANS, SLIDERS, BIO_MAX, MAX_SELECTED_COMPS, num, known, compPricePerSqft, selectedCompsMedian, appeal, funding, compCanSend,
  type DealDraft, type Comp, type StepErrors, type SliderKey, type FundingMode,
} from "./analyzerModel";

export type DA = (typeof dealAnalyzer)["dealAnalyzer"];
export type ExitCopy = { title: string; rentInput: string; missing: Record<"pending" | "arv" | "rent", string>; rows: Record<string, string>; notes: string[] };
export type SetField = <K extends keyof DealDraft>(k: K, v: DealDraft[K]) => void;
type StepProps = { d: DealDraft; set: SetField; errors: StepErrors; c: DA };

/* Sub-panel con cabecera azul marino (Property Status / Exit Plan). */
function NavyPanel({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <div role="group" aria-labelledby={id} className="min-w-0 overflow-hidden rounded-xl border border-rule-strong">
      <h4 id={id} className="bg-brand-dark px-4 py-2.5 text-[14px] font-bold text-white">{title}</h4>
      <div className="space-y-2 bg-surface-2 p-3">{children}</div>
    </div>
  );
}

/* ---------- Paso 1 · Address ---------- */
export function AddressStep({ d, set, errors, c, addressInput, mapSlot }: StepProps & {
  addressInput: (a: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
  mapSlot?: ReactNode;
}) {
  const ids = useId();
  const s = c.strategy;
  return (
    <div className="space-y-5">
      <section className="rounded-xl border-2 border-brand-dark bg-surface p-5 theme-dark:border-rule-strong sm:p-6">
        <h2 className="mb-3 text-[19px] font-bold tracking-tight text-ink sm:text-[20px]">{c.address.label}</h2>
        <Field label={<span className="sr-only">{c.address.label}</span>} help={c.address.hint} error={errors.address}>
          {(a) => addressInput(a)}
        </Field>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,.55fr)_minmax(0,.8fr)] gap-2.5 sm:gap-3">
          <Field label={c.address.city} error={errors.city}>
            {(a) => <input id={a.id} type="text" value={d.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />}
          </Field>
          <Field label={c.address.state} error={errors.state}>
            {(a) => <input id={a.id} type="text" value={d.state} maxLength={2} onChange={(e) => set("state", e.target.value.toUpperCase())} autoComplete="address-level1" aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={`${INPUT} uppercase`} />}
          </Field>
          <Field label={c.address.zip} error={errors.zip}>
            {(a) => <input id={a.id} type="text" value={d.zip} inputMode="numeric" onChange={(e) => set("zip", e.target.value)} autoComplete="postal-code" aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />}
          </Field>
        </div>
        {mapSlot}
      </section>

      <BandCard
        title={s.title}
        aside={
          <button type="button" onClick={() => { set("status", ""); set("plan", ""); }} className="shrink-0 rounded-lg border border-white/70 px-3 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-white/10">
            {s.clear}
          </button>
        }
      >
        <h3 className="text-[20px] font-extrabold tracking-tight text-ink sm:text-[22px]">
          {s.headingBefore}<span className="text-accent">{s.headingLendy}</span>{s.headingAfter}
        </h3>
        <p className="mb-4 mt-1 text-[13px] text-ink-2">{s.sub}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <NavyPanel title={s.statusTitle} id={`${ids}-status`}>
            {STATUSES.map((k) => (
              <ChoiceButton key={k} selected={d.status === k} onClick={() => set("status", k)}>{s.statuses[k]}</ChoiceButton>
            ))}
          </NavyPanel>
          <div className="min-w-0">
            <NavyPanel title={s.planTitle} id={`${ids}-plan`}>
              {PLANS.map((k) => (
                <ChoiceButton key={k} tall selected={d.plan === k} onClick={() => set("plan", k)}>{s.plans[k]}</ChoiceButton>
              ))}
            </NavyPanel>
            <FieldError id={`${ids}-plan-err`}>{errors.plan}</FieldError>
          </div>
        </div>
      </BandCard>
    </div>
  );
}

/* ---------- Paso 2 · Property Details ---------- */
export function PropertyStep({ d, set, errors, c, lookupNote, photos }: StepProps & { lookupNote?: boolean; photos: ReactNode }) {
  const p = c.property;
  const txt = (k: "beds" | "baths" | "sqft" | "yearBuilt", label: string, mode: "numeric" | "decimal" = "numeric") => (
    <Field label={label} error={errors[k]}>
      {(a) => <input id={a.id} type="text" value={d[k]} inputMode={mode} onChange={(e) => set(k, e.target.value)} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />}
    </Field>
  );
  return (
    <PlainCard title={p.title} sub={p.sub}>
      {lookupNote && <p className="-mt-1 mb-4 rounded-lg border border-success/30 bg-success-soft px-3 py-2 text-[12px] font-semibold text-ink">{p.lookupFilled}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {txt("beds", p.beds)}
        {txt("baths", p.baths, "decimal")}
        {txt("sqft", p.sqft)}
        {txt("yearBuilt", p.yearBuilt)}
        <Field label={p.lotSize} help={p.lotSizeHint} error={errors.lotSize}>
          {(a) => <input id={a.id} type="text" value={d.lotSize} onChange={(e) => set("lotSize", e.target.value)} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />}
        </Field>
        <Field label={p.propType} error={errors.propertyType}>
          {(a) => (
            <select id={a.id} value={d.propertyType ?? ""} onChange={(e) => set("propertyType", e.target.value === "" ? null : Number(e.target.value))} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={SELECT}>
              <option value="">{p.propTypeNone}</option>
              {p.propTypes.map((o, i) => <option key={o} value={i}>{o}</option>)}
            </select>
          )}
        </Field>
      </div>
      <div className="mt-6 border-t border-rule pt-5">{photos}</div>
    </PlainCard>
  );
}

/* ---------- Paso 3 · Comps ---------- */
export function HouseThumb({ label }: { label?: string }) {
  return (
    <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-ink-2">
      <svg width="20" height="18" viewBox="0 0 20 18" fill="none" aria-hidden="true"><path d="M2 9 10 2l8 7M4.5 7.5V16h11V7.5M8.5 16v-4.5h3V16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
    </span>
  );
}

export const fmtDate = (iso: string, lang: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "—";
  const [y, m, dd] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, dd));
};

const dayOf = (v: string) => v.trim().match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";

/** Fecha que sí tenemos: la que escribió el usuario, o la de retiro / publicación del listado. */
export function compWhen(x: Pick<Comp, "soldDate" | "listedDate" | "removedDate">, k: DA["comps"], lang: string): string | null {
  const sold = dayOf(x.soldDate);
  if (sold) return fill(k.dates.supplied, { date: fmtDate(sold, lang) });
  const removed = dayOf(x.removedDate);
  if (removed) return fill(k.dates.removed, { date: fmtDate(removed, lang) });
  const listed = dayOf(x.listedDate);
  if (listed) return fill(k.dates.listed, { date: fmtDate(listed, lang) });
  return null;
}

export function StatusBadge({ status, c }: { status: Comp["status"]; c: DA }) {
  if (status !== "Active" && status !== "Inactive") return <span className="text-[12px] text-ink-2">—</span>;
  const active = status === "Active";
  const meaning = active ? c.comps.status.activeMeaning : c.comps.status.inactiveMeaning;
  return (
    <span className={`inline-flex max-w-[11rem] flex-col items-start rounded-md px-2 py-1 text-[11px] font-bold leading-snug ${active ? "bg-amber-soft text-ink" : "border border-rule-strong bg-surface-2 text-ink"}`}>
      <span>{c.comps.status[status]}</span>
      <span className="font-semibold text-ink-2">{meaning}</span>
    </span>
  );
}

const blankComp = { address: "", beds: "", baths: "", sqft: "", miles: "", dom: "", soldDate: "", listedDate: "", removedDate: "", status: "" as const, price: "" };

type ScoutNotice = { text: string; tone: "neutral" | "error"; retry: boolean };

function scoutNotice(k: DA["comps"], suggested: SuggestedCompsResult | "loading" | null): ScoutNotice | null {
  if (suggested === null) return null;
  if (suggested === "loading") return { text: k.suggested.loading, tone: "neutral", retry: false };
  if (suggested.status === "ok") return suggested.comps.length === 0 ? { text: k.suggested.none, tone: "neutral", retry: false } : null;
  const text = {
    not_configured: k.suggested.notConfigured,
    rentcast_error: k.suggested.rentcastError,
    validation: k.suggested.validation,
    forbidden: k.suggested.forbidden,
    not_borrower: k.suggested.notBorrower,
    request_failed: k.suggested.requestFailed,
  }[suggested.reason];
  const retry = suggested.reason === "not_configured" || suggested.reason === "rentcast_error" || suggested.reason === "forbidden" || suggested.reason === "request_failed";
  const neutral = suggested.reason === "not_borrower" || suggested.reason === "not_configured";
  return { text, tone: neutral ? "neutral" : "error", retry };
}

export function CompsStep({ d, set, c, lang, suggested, onRetry }: StepProps & { lang: string; suggested: SuggestedCompsResult | "loading" | null; onRetry?: () => void }) {
  const k = c.comps;
  const [form, setForm] = useState(blankComp);
  const [err, setErr] = useState<{ address?: string; price?: string; number?: string }>({});
  const med = selectedCompsMedian(d.comps);
  const selected = d.comps.filter((x) => x.use).length;
  const notice = scoutNotice(k, suggested);
  const atMax = selected >= MAX_SELECTED_COMPS;
  const update = (id: string, patch: Partial<Comp>) => set("comps", d.comps.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const toggle = (x: Comp, checked: boolean) => {
    if (checked && !compCanSend(x)) return;
    if (checked && !x.use && atMax) return;
    update(x.id, { use: checked });
  };
  const remove = (x: Comp) => set("comps", d.comps.filter((y) => y.id !== x.id));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!form.address.trim()) next.address = k.add.errAddress;
    const p = num(form.price);
    if (!known(p) || p <= 0) next.price = k.add.errPrice;
    const bad = (["beds", "baths", "sqft", "miles", "dom"] as const).some((f) => { const v = num(form[f]); return v !== null && (!known(v) || v < 0); });
    if (bad) next.number = c.errors.number;
    setErr(next);
    if (Object.keys(next).length) return;
    set("comps", [...d.comps, { ...form, address: form.address.trim(), id: `c${Date.now().toString(36)}${d.comps.length}`, source: "manual", use: !atMax }]);
    setForm(blankComp);
  };
  const th = "whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2";
  const td = "whitespace-nowrap px-3 py-2.5 text-[13px] text-ink align-middle";
  const addField = (f: "address" | "beds" | "baths" | "sqft" | "miles" | "dom" | "soldDate" | "price", label: string, error?: string, opts: { type?: string; mode?: "numeric" | "decimal"; wide?: boolean; help?: string } = {}) => (
    <Field label={label} error={error} help={opts.help} className={opts.wide ? "col-span-2" : ""}>
      {(a) => (
        f === "price"
          ? <MoneyInput id={a.id} value={form.price} onChange={(v) => setForm({ ...form, price: v })} describedBy={a.describedBy} invalid={a.invalid} />
          : <input id={a.id} type={opts.type ?? "text"} inputMode={opts.mode} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />
      )}
    </Field>
  );
  const checkbox = (x: Comp) => {
    const blocked = !x.use && (atMax || !compCanSend(x));
    return (
      <input
        type="checkbox"
        checked={x.use}
        disabled={blocked}
        onChange={(e) => toggle(x, e.target.checked)}
        aria-label={fill(k.selectAria, { address: x.address })}
        aria-describedby={blocked && atMax ? "comp-max" : undefined}
        className="h-4 w-4 shrink-0 cursor-pointer accent-[#635bff] disabled:cursor-not-allowed"
      />
    );
  };
  const removeBtn = (x: Comp) => (
    <button type="button" onClick={() => remove(x)} aria-label={fill(k.removeAria, { address: x.address })} className="rounded-md px-2 py-1 text-[16px] leading-none text-ink-2 hover:bg-crit-soft hover:text-crit">×</button>
  );
  const sourceBadge = (x: Comp) => (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${x.source === "suggested" ? "bg-accent-soft text-ink" : "border border-rule-strong text-ink-2"}`}>{k.source[x.source]}</span>
  );
  const meta = (x: Comp) => [`${x.beds || "—"}/${x.baths || "—"}`, x.sqft ? `${fmtNum(num(x.sqft))} ${k.cols.sqft}` : null, x.miles ? `${fmtNum(num(x.miles), 2)} ${k.cols.miles}` : null, x.dom ? `${fmtNum(num(x.dom))} ${k.cols.dom}` : null, compWhen(x, k, lang)].filter(Boolean).join(" · ");
  return (
    <BandCard title={k.title} aside={<span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold text-white">{fill(k.selectedCount, { n: selected })}</span>}>
      <p className="mb-3 text-[13px] text-ink-2">{k.sub}</p>
      <p className="mb-3 text-[13px] text-ink-2">{k.listingsNote}</p>
      <p className="mb-4 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-[12.5px] font-semibold text-ink">{k.locked}</p>
      {d.plan === "rent" && (
        <p className="mb-4 rounded-lg border border-dashed border-rule-strong bg-surface-2 px-4 py-3 text-[13px] text-ink-2">{k.suggested.rental}</p>
      )}
      {notice && (
        <div role={notice.tone === "error" ? "alert" : "status"} className={`mb-4 rounded-lg border px-4 py-3 ${notice.tone === "error" ? "border-crit/30 bg-crit-soft" : "border-dashed border-rule-strong bg-surface-2"}`}>
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="text-[20px]">🐾</span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink">{notice.text}</p>
              {notice.retry && onRetry && (
                <button type="button" onClick={onRetry} className={`${SMALL_BTN} mt-2`}>{k.suggested.retry}</button>
              )}
            </div>
          </div>
        </div>
      )}
      {atMax && <p id="comp-max" role="status" className="mb-3 text-[13px] font-semibold text-ink">{k.maxSelected}</p>}
      {d.comps.length === 0 && suggested === null && <p className="mb-4 text-[13px] text-ink-2">{k.empty}</p>}
      {d.comps.length > 0 && (
        <ul className="space-y-2 md:hidden">
          {d.comps.map((x) => (
            <li key={x.id} className={`rounded-lg border px-3 py-2.5 ${x.use ? "border-accent bg-accent-soft" : "border-rule bg-surface"}`}>
              <div className="flex items-start gap-2.5">
                {checkbox(x)}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold text-ink">{x.address}</span>
                      {!compCanSend(x) && <p className="mt-1 text-[11px] font-semibold text-crit">{k.notSendable}</p>}
                    </div>
                    <span className="shrink-0 text-[13px] font-bold text-ink">{fmtMoney(num(x.price))}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={x.status} c={c} />
                    {sourceBadge(x)}
                  </div>
                  {meta(x) && <p className="mt-1 text-[12px] text-ink-2">{meta(x)}</p>}
                </div>
                {removeBtn(x)}
              </div>
            </li>
          ))}
          <li className="flex items-baseline justify-between gap-3 border-t-2 border-rule-strong pt-2 text-[13px] font-bold text-ink">
            <span>{k.median}</span><span className="font-extrabold">{fmtMoney(med)}</span>
          </li>
        </ul>
      )}
      {d.comps.length > 0 && (
      <div className="relative hidden max-w-full overflow-x-auto rounded-lg border border-rule md:block" tabIndex={0} role="region" aria-label={k.title}>
        <table className="w-full border-collapse">
          <thead className="bg-surface-2">
            <tr>
              <th scope="col" className={th}>{k.cols.use}</th>
              <th scope="col" className={th}>{k.cols.address}</th>
              <th scope="col" className={th}>{k.cols.source}</th>
              <th scope="col" className={th}>{k.cols.bedBath}</th>
              <th scope="col" className={th}>{k.cols.sqft}</th>
              <th scope="col" className={th}>{k.cols.miles}</th>
              <th scope="col" className={th}>{k.cols.dom}</th>
              <th scope="col" className={th}>{k.cols.status}</th>
              <th scope="col" className={th}>{k.cols.ppsf}</th>
              <th scope="col" className={`${th} text-right`}>{k.cols.price}</th>
              <th scope="col" className={th}><span className="sr-only">{c.photos.remove}</span></th>
            </tr>
          </thead>
          <tbody>
            {d.comps.map((x) => (
              <tr key={x.id} className={`border-t border-rule ${x.use ? "" : "opacity-70"}`}>
                <td className={td}>{checkbox(x)}</td>
                <td className={`${td} whitespace-normal`}><span className="flex items-center gap-2.5"><HouseThumb /><span className="font-semibold">{x.address}</span></span>{!compCanSend(x) && <p className="mt-1 text-[11px] font-semibold text-crit">{k.notSendable}</p>}</td>
                <td className={td}>{sourceBadge(x)}</td>
                <td className={td}>{x.beds || "—"}/{x.baths || "—"}</td>
                <td className={td}>{fmtNum(num(x.sqft))}</td>
                <td className={td}>{x.miles ? fmtNum(num(x.miles), 2) : "—"}</td>
                <td className={td}>{x.dom ? fmtNum(num(x.dom)) : "—"}</td>
                <td className={`${td} min-w-[11rem] whitespace-normal`}>
                  <StatusBadge status={x.status} c={c} />
                  {compWhen(x, k, lang) && <div className="mt-1 text-[11px] font-medium text-ink-2">{compWhen(x, k, lang)}</div>}
                </td>
                <td className={td}>{fmtMoney(compPricePerSqft(x))}</td>
                <td className={`${td} text-right font-bold`}>{fmtMoney(num(x.price))}</td>
                <td className={td}>{removeBtn(x)}</td>
              </tr>
            ))}
          </tbody>
            <tfoot>
              <tr className="border-t-2 border-rule-strong bg-surface-2">
                <td colSpan={9} className={`${td} font-bold`}>{k.median}</td>
                <td className={`${td} text-right text-[14px] font-extrabold`}>{fmtMoney(med)}</td>
                <td />
              </tr>
            </tfoot>
        </table>
      </div>
      )}

      <details className="group mt-4 rounded-lg border border-rule-strong bg-surface-2">
        <summary className="cursor-pointer list-none px-4 py-3 text-[14px] font-bold text-ink [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="mr-2 inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
          {k.add.summary}
        </summary>
        <form noValidate onSubmit={submit} className="border-t border-rule px-4 pb-4 pt-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {addField("address", k.add.address, err.address, { wide: true })}
            {addField("beds", k.add.beds, undefined, { mode: "numeric" })}
            {addField("baths", k.add.baths, undefined, { mode: "decimal" })}
            {addField("sqft", k.add.sqft, undefined, { mode: "numeric" })}
            {addField("miles", k.add.miles, undefined, { mode: "decimal" })}
            {addField("dom", k.add.dom, undefined, { mode: "numeric" })}
            {addField("soldDate", k.add.soldDate, undefined, { type: "date", wide: true, help: k.add.soldDateHelp })}
            {addField("price", k.add.price, err.price, { wide: true })}
          </div>
          <FieldError id="comp-num-err">{err.number}</FieldError>
          <button type="submit" className="mt-3 rounded-lg bg-accent px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:opacity-90">{k.add.submit}</button>
        </form>
      </details>
    </BandCard>
  );
}

/* ---------- Paso 4 · Profit Projections ---------- */
const TONE: Record<string, string> = {
  "green-min": "text-success", "green-range": "text-success", yellow: "text-amber", error: "text-crit", none: "text-ink-2",
};

function SliderField({ k, d, set, error, c }: { k: SliderKey; d: DealDraft; set: SetField; error?: string; c: DA }) {
  const p = c.profit;
  const cfg = SLIDERS[k];
  const raw = d[k];
  const v = num(raw);
  const a = appeal(k, raw, d.plan);
  const unset = v === null;
  const status = unset ? p.notSupplied : a === "green-min" ? p.appeal.min : a === "green-range" ? p.appeal.range : a === "yellow" ? p.appeal.yellow : a === "error" ? p.appeal.error : "";
  const label = k === "rate" ? p.rate : k === "points" ? p.points : p.months;
  const rangeVal = known(v) ? Math.min(cfg.max, Math.max(cfg.min, v)) : cfg.min;
  return (
    <Field label={label} error={error} help={p.range[k]}>
      {(f) => (
        <>
          <input id={f.id} type="text" value={raw} inputMode="decimal" placeholder={p.notSupplied} onChange={(e) => set(k, e.target.value)} aria-describedby={f.describedBy} aria-invalid={f.invalid || undefined} className={INPUT} />
          <input
            type="range"
            min={cfg.min}
            max={cfg.max}
            step={cfg.step}
            value={rangeVal}
            onChange={(e) => set(k, e.target.value)}
            aria-label={p.sliderAria[k]}
            aria-valuetext={known(v) ? raw : p.notSupplied}
            data-unset={unset || undefined}
            // En blanco = "no informado": el control se ve neutro (gris), sin un valor de ejemplo.
            className={`mt-2 w-full cursor-pointer ${unset ? "accent-[#9aa4b2] opacity-60" : "accent-[#635bff]"}`}
          />
          <div className="flex justify-between text-[11px] text-ink-2" aria-hidden="true"><span>{p.bounds[k][0]}</span><span>{p.bounds[k][1]}</span></div>
          <p aria-live="polite" className={`min-h-[16px] text-[12px] font-bold ${TONE[a]}`}>{status}</p>
        </>
      )}
    </Field>
  );
}

function Money({ k, label, d, set, error, help }: { k: keyof DealDraft; label: string; d: DealDraft; set: SetField; error?: string; help?: string }) {
  return (
    <Field label={label} error={error} help={help}>
      {(a) => <MoneyInput id={a.id} value={String(d[k])} onChange={(v) => set(k, v as never)} describedBy={a.describedBy} invalid={a.invalid} />}
    </Field>
  );
}

// Índice de la estrategia en exitCosts: venta, BRRRR, renta, financiamiento de dueño.
const PLAN_TO_EXIT = { flip: 0, rent: 2, slow: 3 } as const;

export function ProfitStep({ d, set, errors, c, x }: StepProps & { x: ExitCopy }) {
  const p = c.profit;
  const med = selectedCompsMedian(d.comps);
  const f = funding(d);
  const exitIdx = d.plan ? PLAN_TO_EXIT[d.plan] : null;
  const exit = exitIdx === null ? null : exitCosts(exitIdx, { arv: num(d.sale) || 0, purchase: num(d.purchase) || 0, rehab: num(d.rehab) || 0, rent: num(d.rent) || 0 });
  const pts = num(d.points);
  const missingAssumptions = [
    !known(num(d.closingCosts)) && p.assumptions.closing,
    !known(num(d.holdingMonthly)) && p.assumptions.holding,
    !known(num(d.sellingPct)) && p.assumptions.selling,
  ].filter(Boolean) as string[];
  const row = (label: string, value: number | null, strong = false) => (
    <div className="flex items-baseline justify-between gap-3 border-b border-rule py-2 last:border-0">
      <dt className="min-w-0 text-[13px] text-ink-2">{label}</dt>
      <dd className={`shrink-0 text-[14px] ${strong ? "font-extrabold" : "font-semibold"} text-ink`}>{fmtMoney(value)}</dd>
    </div>
  );
  const summary = "cursor-pointer list-none px-4 py-3 text-[14px] font-bold text-ink [&::-webkit-details-marker]:hidden";
  const chevron = <span aria-hidden="true" className="mr-2 inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>;
  return (
    <PlainCard title={p.title} sub={p.sub}>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Money k="purchase" label={d.status === "owned" ? p.purchaseOwnedLabel : p.purchase} d={d} set={set} error={errors.purchase} help={d.status === "owned" ? p.purchaseOwned : undefined} />
        <Money k="rehab" label={p.rehab} d={d} set={set} error={errors.rehab} help={p.rehabHint} />
        <Money k="sale" label={p.sale} d={d} set={set} error={errors.sale} help={med !== null ? fill(p.saleHint, { value: fmtMoney(med) }) : undefined} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={p.loan} help={p.loanHint} error={errors.loan}>
          {(a) => <input id={a.id} type="text" readOnly value={fmtMoney(num(d.loan))} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={`${INPUT} cursor-default !bg-surface-2`} />}
        </Field>
        <SliderField k="rate" d={d} set={set} error={errors.rate} c={c} />
        <SliderField k="points" d={d} set={set} error={errors.points} c={c} />
        <SliderField k="months" d={d} set={set} error={errors.months} c={c} />
      </div>
      <p className={`${HELP} mt-3`}>{p.sliderHelp}</p>
      <p className="mt-3 text-[13px] font-bold text-ink">
        {known(pts) && f.commitment !== null
          ? fill(p.upfront, { pts: fmtNum(pts, 2), loan: fmtMoney(f.commitment), amount: fmtMoney(f.pointsAmount) })
          : p.upfrontMissing}
      </p>
      <p className={HELP}>{p.pointsHelp}</p>

      {exit && (
        <div className="mt-6 rounded-lg border border-rule bg-surface-2 p-4">
          <h3 className="mb-3 text-[12px] font-bold uppercase tracking-wide text-ink-2">{x.title}</h3>
          {d.plan === "rent" && <div className="mb-3 sm:max-w-[320px]"><Money k="rent" label={x.rentInput} d={d} set={set} error={errors.rent} /></div>}
          {exit.missing ? (
            <p className="text-[12px] text-ink-2">{x.missing[exit.missing]}</p>
          ) : (
            <>
              {exit.rows.map(([key, value]) => (
                <div key={key} className="flex items-center justify-between py-1.5 text-[13px]">
                  <span className="text-ink-2">{x.rows[key]}</span>
                  <span className="font-semibold text-ink">{fmtMoney(value)}</span>
                </div>
              ))}
              <div className="mt-2 border-t border-rule pt-2">
                {exit.totals.map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between py-1 text-[13px]">
                    <span className="font-bold text-ink">{x.rows[key]}</span>
                    <span className={`text-[15px] font-bold ${value < 0 ? "text-crit" : "text-accent"}`}>{fmtMoney(value)}</span>
                  </div>
                ))}
              </div>
              {exitIdx !== null && x.notes[exitIdx] && <p className="mt-2 text-[11px] text-ink-2">{x.notes[exitIdx]}</p>}
            </>
          )}
        </div>
      )}

      <div className="mt-6 border-t border-rule pt-5">
        <h3 className="mb-3 text-[16px] font-bold text-ink">{p.fundingTitle}</h3>
        <div role="group" aria-label={p.modeAria} className="mt-4 grid grid-cols-2 gap-2.5">
          {(["closing", "draws"] as FundingMode[]).map((m) => (
            <button key={m} type="button" aria-pressed={d.mode === m} onClick={() => set("mode", d.mode === m ? "" : m)}
              className={`min-h-[44px] rounded-lg border-2 px-3 text-[13.5px] font-bold transition-colors ${d.mode === m ? "border-accent bg-accent text-white" : "border-rule-strong bg-surface text-ink hover:border-accent"}`}>
              {m === "closing" ? p.modeClosing : p.modeDraws}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-lg border border-rule-strong bg-surface-2 px-4 py-3">
          <span className="text-[14px] font-bold text-ink">{p.cashLabel}</span>
          <span className="text-[22px] font-extrabold tracking-tight text-ink">{f.cashToClose === null ? "—" : fmtMoney(f.cashToClose)}</span>
          <p className="basis-full text-[11.5px] text-ink-2">
            {f.cashToClose === null ? p.cashMissing : f.cashToCloseMissing.length ? fill(p.cashMissingParts, { parts: f.cashToCloseMissing.map((x) => (x === "points" ? p.partPoints : p.partClosing)).join(", ") }) : p.cashNote}
          </p>
        </div>

        <details className="group mt-4 rounded-lg border border-rule-strong">
          <summary className={summary}>{chevron}{p.details.summary}</summary>
          <div className="border-t border-rule px-4 pb-4 pt-3">
            <button type="button" className={`${SMALL_BTN} mb-3`} onClick={() => { set("coverage", ""); set("mode", ""); set("fundPurchase", ""); set("fundRehab", ""); set("fundOther", ""); set("initialRelease", ""); }}>{p.details.clear}</button>
            <div className="grid gap-3 sm:grid-cols-2">
              <Money k="fundPurchase" label={p.details.purchase} d={d} set={set} error={errors.fundPurchase} />
              <Money k="fundRehab" label={p.details.rehab} d={d} set={set} error={errors.fundRehab} />
              <Money k="fundOther" label={p.details.other} d={d} set={set} error={errors.fundOther} />
              <Money k="initialRelease" label={p.details.release} d={d} set={set} error={errors.initialRelease} help={p.details.releaseHint} />
            </div>
            <p className={`${HELP} mt-2`}>{p.details.help}</p>
            <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.5px] text-ink-2">{fill(p.details.reconciled, { mode: d.mode ? (d.mode === "closing" ? p.modeClosing : p.modeDraws) : p.details.modeNone })}</p>
            <dl className="mt-1">
              {row(p.details.rows.commitment, f.commitment, true)}
              {row(p.details.rows.applied, f.appliedAtClosing)}
              {row(p.details.rows.rehabAtClosing, f.rehabAtClosing)}
              {row(p.details.rows.totalAtClosing, f.totalAtClosing)}
              {row(p.details.rows.holdback, f.holdback)}
              {row(p.details.rows.cash, f.cashToClose, true)}
              {row(p.details.rows.remaining, f.remainingRehab)}
            </dl>
          </div>
        </details>

        <details className="group mt-3 rounded-lg border border-rule-strong">
          <summary className={summary}>{chevron}{p.assumptions.summary}</summary>
          <div className="border-t border-rule px-4 pb-4 pt-3">
            <p className={`${HELP} mb-3 mt-0`}>{p.assumptions.help}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <Money k="closingCosts" label={p.assumptions.closing} d={d} set={set} error={errors.closingCosts} />
              <Money k="holdingMonthly" label={p.assumptions.holding} d={d} set={set} error={errors.holdingMonthly} />
              <Field label={p.assumptions.selling} error={errors.sellingPct}>
                {(a) => <input id={a.id} type="text" value={d.sellingPct} inputMode="decimal" onChange={(e) => set("sellingPct", e.target.value)} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={INPUT} />}
              </Field>
            </div>
            <p aria-live="polite" className={`mt-3 text-[12.5px] font-bold ${missingAssumptions.length ? "text-ink-2" : "text-success"}`}>
              {missingAssumptions.length ? fill(p.assumptions.missing, { fields: missingAssumptions.join(", ") }) : p.assumptions.ready}
            </p>
          </div>
        </details>
        <p className={`${HELP} mt-4`}>{p.separate}</p>
      </div>
    </PlainCard>
  );
}

/* ---------- Paso 5 · Borrower Profile ---------- */
export function ProfileStep({ d, set, errors, c }: StepProps) {
  const p = c.profile;
  const ids = useId();
  return (
    <PlainCard title={p.title} sub={p.privacy}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={p.market}>
          {(a) => <input id={a.id} type="text" value={d.market} onChange={(e) => set("market", e.target.value)} className={INPUT} />}
        </Field>
        <Field label={p.bio} error={errors.bio} help={fill(p.bioCount, { n: d.bio.length, max: BIO_MAX })}>
          {(a) => <textarea id={a.id} rows={4} value={d.bio} onChange={(e) => set("bio", e.target.value)} aria-describedby={a.describedBy} aria-invalid={a.invalid || undefined} className={`${INPUT} resize-y`} />}
        </Field>
        <fieldset className="min-w-0">
          <legend className={LABEL}>{p.strategies}</legend>
          <div className="space-y-2 rounded-lg border border-rule-strong bg-surface-2 p-3">
            {(["flip", "brrrr", "refi"] as const).map((k) => (
              <label key={k} htmlFor={`${ids}-${k}`} className="flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold text-ink">
                <input id={`${ids}-${k}`} type="checkbox" checked={d.strategies[k]} onChange={(e) => set("strategies", { ...d.strategies, [k]: e.target.checked })} className="h-4 w-4 accent-[#635bff]" />
                {p.strategyLabels[k]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className={`${HELP} mt-4`}>{p.note}</p>
    </PlainCard>
  );
}
