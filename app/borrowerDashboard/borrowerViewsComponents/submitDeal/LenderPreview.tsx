"use client";

// Vista previa local del Pitch Deck tal como lo ve un prestamista (handoff screen 06).
// Solo presentación desde el borrador: oculta la dirección, los nombres de archivo de las fotos
// y el nombre del prestatario. No es control de acceso (eso lo hace la API con visibility PUBLIC).
/* eslint-disable @next/next/no-img-element -- object URLs locales */
import Image from "next/image";
import type { ReactNode } from "react";
import type { DA } from "./steps";
import { HouseThumb, StatusBadge, compWhen } from "./steps";
import { fmtMoney, fmtNum, fill } from "./fields";
import { num, known, compPricePerSqft, selectedCompsMedian, funding, projection, lotSizeToSqft, purchaseAmount, type DealDraft, type Photo } from "./analyzerModel";

function Card({ title, aside, children, className = "" }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-xl border-2 border-brand-dark bg-surface theme-dark:border-rule-strong ${className}`}>
      <div className="flex items-center justify-between gap-2 bg-brand-dark px-4 py-2.5">
        <h3 className="min-w-0 text-[15px] font-bold text-white">{title}</h3>
        {aside}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Stacked({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-b border-rule py-1.5 last:border-0">
      <dt className="text-[11.5px] text-ink-2">{label}</dt>
      <dd className="break-words text-[13px] font-bold text-ink">{value}</dd>
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-rule py-1.5 last:border-0">
      <dt className="min-w-0 text-[12.5px] text-ink-2">{label}</dt>
      <dd className={`shrink-0 text-right text-[13px] text-ink ${strong ? "font-extrabold" : "font-semibold"}`}>{value}</dd>
    </div>
  );
}

const TONE_CHIP = { green: "bg-success-soft text-ink", yellow: "bg-amber-soft text-ink", red: "bg-crit-soft text-ink" } as const;

export default function LenderPreview({ d, photos, c, lang, note }: { d: DealDraft; photos: Photo[]; c: DA; lang: string; note?: string }) {
  const k = c.deck;
  const s = c.strategy;
  const pr = projection(d);
  const f = funding(d);
  const comps = d.comps.filter((x) => x.use);
  const med = selectedCompsMedian(d.comps);
  const P = purchaseAmount(d), R = num(d.rehab), S = num(d.sale), L = num(d.loan);
  const lot = lotSizeToSqft(d.lotSize);
  const money = (n: number | null) => (n === null || Number.isNaN(n) ? k.notSupplied : fmtMoney(n));
  const hasProfile = Boolean(d.market.trim() || d.bio.trim() || Object.values(d.strategies).some(Boolean));
  const primary = photos[0];

  const stat = (label: string, value: string) => (
    <div className="min-w-0 rounded-lg bg-surface-2 px-2.5 py-2">
      <div className="text-[11px] font-bold text-ink-2">{label}</div>
      <div className="break-words text-[15px] font-extrabold leading-tight text-ink">{value || "—"}</div>
    </div>
  );

  const property = (
    <Card title={k.property} className="order-1">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-3 gap-2 self-start">
          {stat(c.property.beds, d.beds)}
          {stat(c.property.baths, d.baths)}
          {stat(c.property.sqft, d.sqft ? fmtNum(num(d.sqft)) : "")}
          {stat(c.property.yearBuilt, d.yearBuilt)}
          {stat(c.property.lotSize, known(lot) ? d.lotSize.trim() : "")}
          {stat(c.property.propType, d.propertyType === null ? "" : c.property.propTypes[d.propertyType] ?? "")}
        </div>
        <figure className="min-w-0">
          {primary ? (
            <img src={primary.url} alt={k.photoAlt} className="aspect-[4/3] w-full rounded-lg object-cover" />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-rule-strong bg-surface-2 text-[12.5px] text-ink-2">{k.noPhoto}</div>
          )}
          {photos.length > 0 && <figcaption className="mt-1 text-[11.5px] text-ink-2">{fill(k.photoCount, { n: photos.length })}</figcaption>}
        </figure>
      </div>
    </Card>
  );

  const compsCard = (
    <Card title={k.comps} className="order-4" aside={<span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[11.5px] font-bold text-white">{fill(c.comps.selectedCount, { n: comps.length })}</span>}>
      {comps.length === 0 ? (
        <p className="text-[13px] text-ink-2">{k.noComps}</p>
      ) : (
        <>
        <ol className="sm:hidden">
          {comps.map((x, i) => (
            <li key={x.id} className="border-b border-rule py-2 last:border-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 text-[13px] font-semibold text-ink">{i + 1}. {x.address}</span>
                <span className="shrink-0 text-[13px] font-bold text-ink">{fmtMoney(num(x.price))}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={x.status} c={c} />
              </div>
              <p className="mt-1 text-[11.5px] text-ink-2">
                {[`${x.beds || "—"}/${x.baths || "—"}`, x.sqft && `${fmtNum(num(x.sqft))} ${c.comps.cols.sqft}`, x.miles && `${fmtNum(num(x.miles), 2)} ${c.comps.cols.miles}`, x.dom && `${fmtNum(num(x.dom))} ${c.comps.cols.dom}`, compWhen(x, c.comps, lang), compPricePerSqft(x) !== null && `${fmtMoney(compPricePerSqft(x))}/${c.comps.cols.sqft.toLowerCase()}`].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
          <li className="flex items-baseline justify-between gap-2 border-t-2 border-rule-strong pt-2 text-[13px] font-bold text-ink">
            <span>{c.comps.median}</span><span className="font-extrabold">{fmtMoney(med)}</span>
          </li>
        </ol>
        <div className="relative hidden max-w-full overflow-x-auto sm:block" tabIndex={0} role="region" aria-label={k.comps}>
          <table className="w-full min-w-[470px] border-collapse text-[12.5px]">
            <thead>
              <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.5px] text-ink-2">
                <th scope="col" className="py-1.5 pr-2">#</th>
                <th scope="col" className="py-1.5 pr-2">{c.comps.cols.address}</th>
                <th scope="col" className="py-1.5 pr-2">{c.comps.cols.bedBath}</th>
                <th scope="col" className="py-1.5 pr-2">{c.comps.cols.sqft}</th>
                <th scope="col" className="py-1.5 pr-2">{c.comps.cols.status}</th>
                <th scope="col" className="py-1.5 pr-2">{c.comps.cols.ppsf}</th>
                <th scope="col" className="py-1.5 text-right">{c.comps.cols.price}</th>
              </tr>
            </thead>
            <tbody>
              {comps.map((x, i) => (
                <tr key={x.id} className="border-t border-rule text-ink">
                  <td className="py-2 pr-2 font-bold">{i + 1}</td>
                  <td className="py-2 pr-2"><span className="flex items-center gap-2"><span className="hidden sm:inline-flex"><HouseThumb /></span><span className="font-semibold">{x.address}</span></span></td>
                  <td className="whitespace-nowrap py-2 pr-2">{x.beds || "—"}/{x.baths || "—"}</td>
                  <td className="whitespace-nowrap py-2 pr-2">{fmtNum(num(x.sqft))}</td>
                  <td className="py-2 pr-2"><StatusBadge status={x.status} c={c} />{compWhen(x, c.comps, lang) && <div className="mt-1 text-[11px] font-medium text-ink-2">{compWhen(x, c.comps, lang)}</div>}</td>
                  <td className="whitespace-nowrap py-2 pr-2">{fmtMoney(compPricePerSqft(x))}</td>
                  <td className="whitespace-nowrap py-2 text-right font-bold">{fmtMoney(num(x.price))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-rule-strong">
                <td colSpan={6} className="py-2 font-bold text-ink">{c.comps.median}</td>
                <td className="py-2 text-right font-extrabold text-ink">{fmtMoney(med)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        </>
      )}
    </Card>
  );

  const profitPositive = pr.netProfit !== null && pr.netProfit >= 0;
  const profit = (
    <Card title={k.profitTitle} aside={pr.netProfit !== null && <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${profitPositive ? "bg-success-soft text-ink" : "bg-crit-soft text-ink"}`}>{profitPositive ? k.makesMoney : k.losesMoney}</span>}>
      <p className="mb-2 text-[11.5px] text-ink-2">{k.profitFormula}</p>
      <dl>
        <Row label={c.profit.sale} value={money(S)} />
        <Row label={c.profit.purchase} value={money(P)} />
        <Row label={c.profit.rehab} value={money(R)} />
        <Row label={k.otherRow} value={pr.otherCosts === null ? k.pending : fmtMoney(pr.otherCosts)} />
      </dl>
      <div className="mt-3 rounded-lg bg-surface-2 p-3 text-center">
        <div className={`text-[24px] font-extrabold tracking-tight ${pr.netProfit === null ? "text-ink-2" : profitPositive ? "text-success" : "text-crit"}`}>{pr.netProfit === null ? "—" : fmtMoney(pr.netProfit)}</div>
        <div className="text-[11.5px] font-bold uppercase tracking-[0.5px] text-ink-2">{k.net}</div>
      </div>
      <dl className="mt-2">
        <Row label={k.ltv} value={pr.ltv === null ? "—" : <span className={`rounded-full px-2 py-0.5 ${pr.ltvTone ? TONE_CHIP[pr.ltvTone] : ""}`}>{fmtNum(pr.ltv, 2)}%</span>} />
        <Row label={k.margin} value={pr.margin === null ? "—" : `${fmtNum(pr.margin, 1)}%`} />
        <Row label={k.drop} value={pr.drop10 === null ? "—" : fmtMoney(pr.drop10)} />
      </dl>
    </Card>
  );

  const profile = hasProfile ? (
    <Card title={k.borrower}>
      <div className="flex items-center gap-3">
        <span role="img" aria-label={k.avatarAlt} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-ink-2">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><circle cx="11" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M3.5 19c1.2-3.5 4-5 7.5-5s6.3 1.5 7.5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </span>
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold text-ink">{k.borrower}</div>
          <div className="text-[12px] text-ink-2">{d.market.trim() || k.borrowerSub}</div>
        </div>
      </div>
      {d.bio.trim() && <p className="mt-3 whitespace-pre-line break-words text-[13px] leading-[1.5] text-ink">{d.bio.trim()}</p>}
      {Object.values(d.strategies).some(Boolean) && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {(["flip", "brrrr", "refi"] as const).filter((x) => d.strategies[x]).map((x) => (
            <li key={x} className="rounded-full border border-rule-strong bg-surface-2 px-2.5 py-0.5 text-[12px] font-bold text-ink">{c.profile.strategyLabels[x]}</li>
          ))}
        </ul>
      )}
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {(["volume", "lenders", "onTime"] as const).map((x) => (
          <div key={x} className="rounded-lg bg-surface-2 px-1 py-2">
            <dd className="text-[15px] font-extrabold text-ink">—</dd>
            <dt className="text-[10.5px] text-ink-2">{k.stats[x]}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[11.5px] font-semibold text-ink-2">{k.historyNote}</p>
      <p className="mt-1 text-[11px] text-ink-2">{k.profileFoot}</p>
    </Card>
  ) : (
    <section className="min-w-0 rounded-xl border-2 border-dashed border-rule-strong p-4">
      <h3 className="text-[14px] font-bold text-ink">{k.profileTitleEmpty}</h3>
      <p className="mt-1 text-[12.5px] text-ink-2">{k.profileEmpty}</p>
    </section>
  );

  const loanCard = (
    <section className="order-2 min-w-0 overflow-hidden rounded-xl border-2 border-brand-dark bg-surface theme-dark:border-rule-strong">
      <div className="grid grid-cols-2 bg-brand-dark text-[15px] font-bold text-white">
        <h3 className="px-4 py-2.5">{k.loan}</h3>
        <h3 className="border-l border-white/25 px-4 py-2.5">{k.ret}</h3>
      </div>
      <div className="grid grid-cols-2">
        <div className="min-w-0 p-3 sm:p-4">
          <div className="text-[11.5px] font-bold text-ink-2">{k.requested}</div>
          <div className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[24px]">{money(L)}</div>
          <p className="text-[10.5px] text-ink-2">{k.requestedNote}</p>
          <dl className="mt-2">
            <Stacked label={k.payment} value={pr.payment === null ? k.notSupplied : `${fmtMoney(pr.payment)}${k.perMonth}`} />
            <Stacked label={k.rateRow} value={known(num(d.rate)) ? fill(k.rateValue, { rate: fmtNum(num(d.rate), 2) }) : k.notSupplied} />
            <Stacked label={k.termRow} value={known(num(d.months)) ? fill(k.termValue, { months: fmtNum(num(d.months)) }) : k.notSupplied} />
          </dl>
        </div>
        <div className="min-w-0 bg-accent-soft p-3 sm:p-4">
          <div className="text-[11.5px] font-bold text-ink-2">{k.lenderEarns}</div>
          <div className="text-[22px] font-extrabold tracking-tight text-[#4f46e5] theme-dark:text-[#c7d2fe] sm:text-[24px]">{pr.lenderEarns === null ? k.pending : fmtMoney(pr.lenderEarns)}</div>
          <dl className="mt-2">
            <Stacked label={k.interestRow} value={pr.interest === null ? k.notSupplied : fmtMoney(pr.interest)} />
            <Stacked label={k.pointsRow} value={pr.pointsAmount === null ? k.notSupplied : `${fmtNum(num(d.points), 2)}% · ${fmtMoney(pr.pointsAmount)}`} />
            <Stacked label={k.feesRow} value={k.feesValue} />
          </dl>
          <p className="mt-1 text-[10.5px] text-ink-2">{k.earnNote}</p>
        </div>
      </div>
      <div className="border-t border-rule px-4 py-3">
        <p className="text-[11px] text-ink-2">{k.baselineNote}</p>
        <div className="mt-2 text-[11.5px] font-bold uppercase tracking-[0.5px] text-ink-2">{k.fundingReq}</div>
        <p className="text-[13px] font-semibold text-ink">
          {[d.coverage && c.profit.coverOptions[d.coverage], d.mode && (d.mode === "closing" ? c.profit.modeClosing : c.profit.modeDraws)].filter(Boolean).join(" · ") || k.notSupplied}
        </p>
        <div className="mt-2 flex items-baseline justify-between gap-3">
          <span className="text-[13px] font-bold text-ink">{k.cashRow}</span>
          <span className="text-[18px] font-extrabold text-ink">{f.cashToClose === null ? "—" : fmtMoney(f.cashToClose)}</span>
        </div>
        <div className="mt-3 flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <button type="button" disabled aria-describedby="deck-offer-note" className="w-full cursor-not-allowed rounded-lg bg-accent px-4 py-3 text-[15px] font-extrabold text-white opacity-80">{k.makeOffer}</button>
            <p id="deck-offer-note" className="mt-1 text-[11px] text-ink-2">{k.makeOfferNote}</p>
          </div>
          <Image src="/lendy/lendy-pointing.webp" alt="" width={347} height={363} className="h-auto w-[64px] shrink-0 sm:w-[76px]" />
        </div>
        <details className="group mt-3 rounded-lg border border-rule-strong">
          <summary className="cursor-pointer list-none px-3 py-2 text-[13px] font-bold text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="mr-2 inline-block transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>{k.breakdown}
          </summary>
          <dl className="border-t border-rule px-3 py-1">
            <Row label={k.breakdownPurchase} value={fmtMoney(f.appliedAtClosing)} />
            <Row label={k.breakdownRehabClosing} value={fmtMoney(f.rehabAtClosing)} />
            <Row label={k.breakdownHoldback} value={fmtMoney(f.holdback)} />
          </dl>
        </details>
      </div>
    </section>
  );

  const notes = (
    <section className="order-3 min-w-0 rounded-xl border-2 border-amber bg-surface p-4">
      <h3 className="mb-2 flex items-center gap-2 text-[16px] font-extrabold text-ink"><span aria-hidden="true">🐾</span>{k.notesTitle}</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div>
          <h4 className="text-[13px] font-bold text-ink">{k.like}</h4>
          <p className="text-[12.5px] leading-[1.5] text-ink-2">{pr.netProfit === null ? k.likeMissing : fill(k.likeLine, { profit: fmtMoney(pr.netProfit) })}</p>
          {f.purchaseFunding !== null && <p className="mt-1 text-[12.5px] leading-[1.5] text-ink-2">{fill(k.fundLine, { purchase: fmtMoney(f.purchaseFunding), rehab: fmtMoney(f.rehabFunding), cash: fmtMoney(f.cashToClose) })}</p>}
        </div>
        <div>
          <h4 className="text-[13px] font-bold text-ink">{k.caution}</h4>
          <p className="text-[12.5px] leading-[1.5] text-ink-2">{pr.drop10 === null ? k.cautionMissing : fill(k.cautionLine, { amount: fmtMoney(pr.drop10) })}</p>
        </div>
      </div>
      <h4 className="mt-3 text-[13px] font-bold text-ink">{k.before}</h4>
      <p className="text-[12.5px] leading-[1.5] text-ink-2">{k.beforeLine}</p>
    </section>
  );

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[20px] font-extrabold tracking-tight text-ink sm:text-[22px]">🔒 {k.addressHidden}</h2>
        <div className="flex flex-wrap gap-1.5">
          {d.status && <span className="rounded-full border border-rule-strong bg-surface-2 px-3 py-1 text-[12px] font-bold text-ink">{s.statuses[d.status]}</span>}
          {d.plan && <span className="rounded-full bg-brand-dark px-3 py-1 text-[12px] font-bold text-white theme-dark:bg-accent-soft theme-dark:text-ink">{s.plans[d.plan]}</span>}
        </div>
      </div>
      {note && <p className="mb-4 text-[12px] text-ink-2">{note}</p>}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {property}
          {compsCard}
          <div className="order-5 grid gap-4 sm:grid-cols-2">
            {profit}
            {profile}
          </div>
        </div>
        <div className="contents lg:flex lg:flex-col lg:gap-4">
          {loanCard}
          {notes}
        </div>
      </div>
    </div>
  );
}
