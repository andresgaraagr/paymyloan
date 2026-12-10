"use client";

import Link from "next/link";
import { useSite } from "../layout/SiteShell";
import { Files, CalendarClock, Zap, TrendingUp, Globe, Sparkles } from "lucide-react";
import FireYourselfNote from "./FireYourselfNote";
import PunchChecklist from "./PunchChecklist";
import TryItNow from "./TryItNow";
import WhatYouHave from "./WhatYouHave";

export default function BorrowerLandingView() {
  const { t } = useSite();
  const l = t.prototype.borrowerLanding;
  const v12 = t.uiV12;

  return (
    <div className="flex w-full flex-col bg-bg text-ink animate-in fade-in duration-300">
      
      {/* HERO */}
      <section className="mx-auto w-full max-w-[1100px] px-6 py-20 text-center lg:py-28">
        <div className="mb-6 inline-block rounded-[20px] border border-success bg-success-soft px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.3px] text-success">
          {l.hero.badge}
        </div>
        <FireYourselfNote label={v12.fire.label} item={v12.fire.item} />
        <h1 className="mb-5 text-[40px] font-black leading-[1.08] tracking-[-1.5px] text-ink sm:text-[54px]">
          {l.hero.title1}
          <br />
          <span className="text-accent">{l.hero.title2}</span>
        </h1>
        <p className="mx-auto mb-9 max-w-[640px] text-[19px] leading-[1.6] text-ink-2">
          {l.hero.sub}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="inline-block rounded-[7px] bg-accent px-8 py-[14px] text-[16px] font-bold text-white transition-opacity hover:opacity-90"
          >
            {l.hero.btn1}
          </Link>
          <Link
            href="/demo"
            className="inline-block rounded-[7px] border border-rule-strong bg-surface px-7 py-[14px] text-[15px] font-semibold text-ink transition-colors hover:border-ink-3"
          >
            {l.hero.btn2}
          </Link>
        </div>
        
        <div className="mt-6 flex justify-center">
          <Link
            href="/publicDemo?flow=borrower"
            className="group flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-5 py-2 text-[13px] font-bold text-accent transition-all hover:bg-accent hover:text-white no-underline"
          >
            <Zap size={14} className="fill-accent transition-colors group-hover:fill-white" />
            {t.prototype.lenderLanding.hero.demoBtn || "Take the Interactive Demo Tour"}
          </Link>
        </div>
        <div className="mx-auto mt-12 max-w-[720px] text-left">
          <PunchChecklist items={v12.checklist.borrower} pendingNote={v12.checklist.videoPending} />
        </div>
      </section>

      <TryItNow />

      <section className="mx-auto w-full max-w-[1100px] px-6 pb-8">
        <WhatYouHave title={v12.vs.title} have={v12.vs.have} get={v12.vs.get} rows={v12.vs.borrower} />
      </section>

      {/* PROOF STRIP */}
      <div className="border-y border-rule bg-surface-2 px-6 py-6">
        <div className="mx-auto flex max-w-[1100px] flex-wrap justify-center gap-10 sm:gap-14">
          {l.proof.items.map((item, idx) => (
            <div key={idx} className="text-center">
              <div className="text-[26px] font-black tracking-[-0.5px] text-ink">{item.val}</div>
              <div className="mt-0.5 text-[12px] font-medium text-ink-3">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES SECTION */}
      <section className="mx-auto w-full max-w-[1100px] px-6 py-20 lg:py-[88px]">
        <div className="mb-3 text-[12px] font-bold uppercase tracking-[1px] text-accent">
          {l.features.label}
        </div>
        <h2 className="mb-4 text-[32px] font-black leading-[1.12] tracking-[-0.8px] text-ink sm:text-[38px]">
          {l.features.title}
        </h2>
        <p className="mb-14 max-w-[580px] text-[17px] leading-[1.6] text-ink-2">
          {l.features.sub}
        </p>
        
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <Files size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[0].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">{l.features.cards[0].desc}</div>
          </div>

          {/* Card 2 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <CalendarClock size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[1].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">{l.features.cards[1].desc}</div>
          </div>

          {/* Card 3 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <Zap size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[2].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">{l.features.cards[2].desc}</div>
          </div>

          {/* Card 4 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <TrendingUp size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[3].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">{l.features.cards[3].desc}</div>
          </div>

          {/* Card 5 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <Globe size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[4].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">{l.features.cards[4].desc}</div>
          </div>

          {/* Card 6 */}
          <div className="group rounded-xl border border-rule bg-surface p-7 transition-all duration-300 lg:hover:-translate-y-1 lg:hover:scale-[1.02] lg:hover:rounded-2xl lg:hover:border-accent lg:hover:bg-surface-2 lg:hover:shadow-lg">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] bg-accent-soft text-accent transition-colors duration-300 lg:group-hover:bg-accent lg:group-hover:text-white">
              <Sparkles size={18} strokeWidth={2.5} />
            </div>
            <div className="mb-2 text-[15px] font-black text-ink">{l.features.cards[5].title}</div>
            <div className="text-[13px] leading-[1.7] text-ink-2">
              {l.features.cards[5].desc.replace("Coming soon.", "").replace("Próximamente.", "")}
              <span className="font-semibold text-accent">
                {l.features.cards[5].desc.includes("Próximamente") ? " Próximamente." : " Coming soon."}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-rule bg-surface-2 px-6 py-20 lg:py-[88px]">
        <div className="mx-auto max-w-[1100px]">
          <div className="mb-2 text-[12px] font-bold uppercase tracking-[1px] text-accent">
            {l.how.label}
          </div>
          <h2 className="mb-2 text-[32px] font-black leading-[1.12] tracking-[-0.8px] text-ink sm:text-[38px]">
            {l.how.title}
          </h2>
          <p className="m-0 text-[17px] leading-[1.6] text-ink-2">
            {l.how.sub}
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {l.how.steps.map((step, idx) => (
              <div key={idx} className="rounded-xl border border-rule bg-surface p-7">
                <div className="mb-3.5 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-accent text-[14px] font-black text-white">
                  {idx + 1}
                </div>
                <div className="mb-2 text-[16px] font-bold text-ink">{step.title}</div>
                <div className="text-[13px] leading-[1.65] text-ink-2">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="bg-brand-dark px-6 py-20 text-center">
        <h2 className="mb-[14px] text-[32px] font-black tracking-[-0.6px] text-white sm:text-[38px]">
          {l.cta.title1}<br />{l.cta.title2}
        </h2>
        <p className="mx-auto mb-8 max-w-[500px] text-[16px] text-ink-3">
          {l.cta.sub}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="inline-block rounded-[7px] bg-accent px-[34px] py-[15px] text-[16px] font-bold text-white transition-opacity hover:opacity-90"
          >
            {l.cta.btn1}
          </Link>
          <Link
            href="/demo"
            className="inline-block rounded-[7px] border border-white/20 bg-transparent px-[28px] py-[15px] text-[15px] font-semibold text-white transition-colors hover:border-white/50"
          >
            {l.cta.btn2}
          </Link>
        </div>
      </section>

    </div>
  );
}