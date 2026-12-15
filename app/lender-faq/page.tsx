"use client";

import Link from "next/link";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import SimpleHeader from "@/app/components/ambos/SimpleHeader";
import { ShieldCheck, UserCheck, FileText, Home, CalendarCheck } from "lucide-react";
import LenderFaqGroups from "@/app/components/lender/LenderFaqGroups";

// Iconos en orden para los Trust Badges
const TRUST_ICONS = [ShieldCheck, UserCheck, FileText, Home, CalendarCheck];

function LenderFaqContent() {
  const { t } = useSite();
  const lf = t.lenderFaq;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <SimpleHeader />
      
      {/* HERO */}
      <div className="bg-brand-dark px-6 py-16 text-center">
        <div className="mb-3.5 text-[11px] font-bold uppercase tracking-[1.5px] text-brand-purple">
          {lf.hero.label}
        </div>
        <h1 className="mb-3.5 text-[36px] font-black leading-[1.2] text-white">
          {lf.hero.title}
        </h1>
        <p className="mx-auto max-w-[560px] text-[16px] leading-[1.7] text-ink-3">
          {lf.hero.sub}
        </p>
      </div>

      <main className="mx-auto w-full max-w-[780px] px-6 py-16">
        
        {/* TRUST BADGES */}
        <div className="mb-12 flex flex-wrap gap-4">
          {lf.trustBadges.map((badge, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <div key={i} className="flex-1 min-w-[160px] rounded-[10px] border border-rule bg-surface-2 p-4 text-center">
                <div className="mb-2.5 mx-auto flex h-8 w-8 items-center justify-center text-accent">
                  <Icon size={24} strokeWidth={2} />
                </div>
                <div className="mb-1 text-[12px] font-bold text-ink">{badge.title}</div>
                <div className="text-[11px] text-ink-3">{badge.sub}</div>
              </div>
            );
          })}
        </div>

        {/* FAQ GROUPS */}
        <LenderFaqGroups groups={lf.faqGroups} />

        {/* BOTTOM CTA */}
        <div className="mt-12 rounded-xl bg-brand-dark p-10 text-center">
          <div className="mb-2 text-[22px] font-extrabold text-white">{lf.cta.title}</div>
          <div className="mb-6 text-[14px] text-ink-3">{lf.cta.sub}</div>
          <Link href="/register" className="inline-block rounded-md bg-accent px-9 py-3.5 text-[15px] font-bold text-white transition-colors hover:bg-blue-700">
            {lf.cta.btn}
          </Link>
        </div>

      </main>
    </div>
  );
}

export default function LenderFaqPage() {
  return (
    <SiteShell isMinimal={true}>
      <LenderFaqContent />
    </SiteShell>
  );
}