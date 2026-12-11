"use client";

import { useState } from "react";
import Link from "next/link";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { MetricCard } from "@/app/components/ui";
import LandingHeader from "@/app/components/landing/LandingHeader";
import { fmtCents, useAffiliate } from "@/app/lib/affiliates";

export default function AffiliatesPage() {
  return (
    <SiteShell isMinimal={true}>
      <AffiliatesContent />
    </SiteShell>
  );
}

function AffiliatesContent() {
  const { t } = useSite();
  const a = t.affiliates;

  const [copied, setCopied] = useState(false);
  const { me, error } = useAffiliate();
  const refCode = me?.isAffiliate ? (me.code || "—") : "—";
  const refUrl = me?.link || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(refUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <LandingHeader />
      <div className="mx-auto w-full max-w-[860px] px-6 pb-24 pt-10">
        
        {/* Header */}
        <div className="mb-8">
        <h1 className="mb-1.5 text-[22px] font-bold tracking-tight text-ink">{a.title}</h1>
        <p className="text-[14px] text-ink-3">{a.subtitle}</p>
      </div>

      {/* Stats Strip */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MetricCard 
          label={a.metrics.totalEarned} 
          value={me?.paidCents == null ? "—" : fmtCents(me.paidCents)} 
          accent 
        />
        <MetricCard 
          label={a.metrics.activeRef} 
          value={me?.referralsCount == null ? "—" : String(me.referralsCount)} 
        />
        <MetricCard 
          label={a.metrics.monthlyRes} 
          value="—" 
        />
        <MetricCard 
          label={a.metrics.nextPayout} 
          value={me?.pendingCents == null ? "—" : fmtCents(me.pendingCents)} 
        />
      </div>

      {/* Link Card */}
      <div className="mb-5 rounded-xl border border-rule bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="mb-1 text-[15px] font-bold text-ink">{a.link.title}</h2>
        <p className="mb-5 text-[13px] text-ink-3">{a.link.sub}</p>
        
        <div className="mb-3 flex overflow-hidden rounded-lg border border-rule bg-surface-2 p-1">
          <input 
            type="text" 
            value={refUrl} 
            readOnly 
            className="flex-1 bg-transparent px-3 font-mono text-[13px] text-ink-2 outline-none"
          />
          <button 
            onClick={handleCopy}
            className="shrink-0 rounded-md bg-accent px-5 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            {copied ? a.link.copied : a.link.copyBtn}
          </button>
        </div>
        
        <div className="text-[12px] text-ink-3">
          <strong className="font-semibold text-ink">{a.link.hint.split('{code}')[0]} {refCode}</strong>
          {a.link.hint.split('{code}')[1]}
        </div>
      </div>

      {/* How it Works Grid */}
      <div className="mb-5 rounded-xl border border-rule bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="mb-1 text-[15px] font-bold text-ink">{a.how.title}</h2>
        <p className="mb-5 text-[13px] text-ink-3">{a.how.sub}</p>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {a.how.steps.map((step, idx) => (
            <div key={idx} className="rounded-lg border border-rule bg-surface-2 p-[18px]">
              <div className="mb-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-white">
                {idx + 1}
              </div>
              <div className="mb-1 text-[13px] font-bold text-ink">{step.title}</div>
              <div className="text-[12px] leading-relaxed text-ink-3">{step.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Earnings Table */}
      <div className="rounded-xl border border-rule bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="mb-1 text-[15px] font-bold text-ink">{a.table.title}</h2>
        <p className="mb-5 text-[13px] text-ink-3">{a.table.sub}</p>
        
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-rule">
                <th className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{a.table.col1}</th>
                <th className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{a.table.col2}</th>
                <th className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{a.table.col3}</th>
                <th className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-3">{a.table.col4}</th>
              </tr>
            </thead>
            <tbody className="text-ink">
              {a.table.rows.map((row, idx) => (
                <tr key={idx} className="border-b border-rule last:border-0">
                  <td className="py-3">{row[0]}</td>
                  <td className="py-3">{row[1]}</td>
                  <td className="py-3 font-bold text-accent">{row[2]}</td>
                  <td className="py-3">{row[3]}</td>
                </tr>
              ))}
              {error && (
                <tr><td colSpan={4} className="pt-3 text-[13px] text-crit">{error}</td></tr>
              )}
              <tr>
                <td colSpan={4} className="pt-3 text-[13px] text-ink-3">
                  <Link href="/affiliate-dashboard" className="font-bold text-accent">{a.title}</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      </div>
    </div>
  );
}