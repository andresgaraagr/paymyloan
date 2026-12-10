"use client";

import { api, apiFetch } from "@/app/lib/apiFetch";
import { formatIsoDate, formatMoney } from "@/app/lib/money";
import type { ScheduleItem } from "@/app/types/api";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";

function MissedPaymentContent() {
  const { t, lang } = useSite();
  const mp = t.missedPayment;
  const searchParams = useSearchParams();
  const contractId = searchParams?.get("contractId");
  
  const [view, setView] = useState<"borrower" | "lender">("borrower");
  // Permite conectarse a tu backend si proveemos el ID
  const [contract, setContract] = useState<any>(null);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [balance, setBalance] = useState<{ principalBalance?: string; accruedInterestNotYetBilled?: string } | null>(null);

  useEffect(() => {
    if (!contractId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(API_ROUTES.contracts.byId(contractId));
        const json = await res.json();
        if (!cancelled && json.success) setContract(json.data);
      } catch (e) {
        console.error(e);
      }
      try {
        const [rows, bal] = await Promise.all([
          api<ScheduleItem[]>(API_ROUTES.contracts.schedule(contractId)),
          api<{ principalBalance?: string; accruedInterestNotYetBilled?: string }>(API_ROUTES.contracts.balance(contractId)),
        ]);
        if (cancelled) return;
        setSchedule(Array.isArray(rows) ? rows : []);
        setBalance(bal);
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { cancelled = true; };
  }, [contractId]);

  const open = schedule
    .filter((row) => row.status === "PENDING" || row.status === "PARTIALLY_PAID")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const late = open[0];
  const lateFee = late ? Number(late.lateFeeAssessed) : null;
  const totalDue = late ? Number(late.totalDue) + (Number.isFinite(lateFee) ? lateFee || 0 : 0) : null;

  return (
    <div className="max-w-[760px] animate-in fade-in duration-300">
      <div className="text-[22px] font-[800] text-ink mb-[4px]">
        {mp.title}
      </div>
      <div className="text-[13px] text-ink-3 mb-[24px]">
        {contract ? `${contract.property?.addressLine1} · Préstamo #${contract.contractNumber}` : mp.subtitle}
      </div>

      {/* Score Impact Banner */}
      <div className="bg-[#1a0a2e] border-2 border-accent rounded-[10px] p-[18px_22px] mb-[20px] flex justify-between items-center gap-[16px] flex-wrap md:flex-nowrap">
        <div className="flex gap-[12px] items-start">
          <div className="w-[36px] h-[36px] bg-accent rounded-[8px] flex items-center justify-center shrink-0">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7.5" stroke="#fff" strokeWidth="1.5" />
              <path d="M9 5v4M9 12v.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="text-[13px] font-[800] text-white mb-[4px]">{mp.scoreBanner.title}</div>
            <div className="text-[11px] text-[#a89df9] leading-[1.7]">{mp.scoreBanner.desc}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">{mp.scoreBanner.currentScore}</div>
          <div className="text-[32px] font-[800] text-white tracking-[-0.5px]">—</div>
          <div className="text-[11px] text-[#ef9a9a] font-[700] mt-[2px]">{mp.scoreBanner.projectedDrop}</div>
        </div>
      </div>

      <div className="flex gap-[8px] mb-[20px]">
        <button 
          onClick={() => setView("borrower")}
          className={`px-[18px] py-[7px] rounded-[6px] text-[13px] font-[600] cursor-pointer border transition-colors ${view === "borrower" ? "bg-accent text-white border-accent" : "border-rule bg-surface text-ink-3 hover:bg-surface-2"}`}
        >
          {mp.viewToggle.borrower}
        </button>
        <button 
          onClick={() => setView("lender")}
          className={`px-[18px] py-[7px] rounded-[6px] text-[13px] font-[600] cursor-pointer border transition-colors ${view === "lender" ? "bg-accent text-white border-accent" : "border-rule bg-surface text-ink-3 hover:bg-surface-2"}`}
        >
          {mp.viewToggle.lender}
        </button>
      </div>

      {view === "borrower" ? (
        <div className="animate-in fade-in duration-300">
          <div className="bg-crit-soft border-2 border-[#dc2626] rounded-[10px] p-[20px_24px] mb-[24px] flex gap-[16px] items-start">
            <div className="w-[40px] h-[40px] bg-[#dc2626] rounded-[8px] flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 2L2 17h16L10 2z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M10 8v4M10 14.5v.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="text-[16px] font-[800] text-crit">{mp.alert.title}</div>
              <div className="text-[13px] text-[#7f1d1d] mt-[3px] leading-[1.6]">{mp.alert.sub}</div>
            </div>
          </div>

          <div className="bg-surface border border-rule rounded-[10px] p-[22px_24px] mb-[20px]">
            <div className="text-[14px] font-[700] mb-[14px] text-ink">{mp.paymentCard.title}</div>
            <div className="flex justify-between text-[13px] py-[8px] border-b border-bg">
              <span className="text-ink-3">{mp.paymentCard.monthly}</span>
              <span className="font-[700] text-ink">{late ? formatMoney(late.totalDue) : "—"}</span>
            </div>
            <div className="flex justify-between text-[13px] py-[8px] border-b border-bg">
              <span className="text-ink-3">{mp.paymentCard.lateFee}</span>
              <span className="font-[700] text-crit">{late ? formatMoney(late.lateFeeAssessed) : "—"}</span>
            </div>
            <div className="flex justify-between text-[13px] py-[8px] border-b border-bg">
              <span className="text-ink-3">{mp.paymentCard.perDiem}</span>
              <span className="font-[700] text-amber">{balance?.accruedInterestNotYetBilled != null ? formatMoney(balance.accruedInterestNotYetBilled) : "—"}</span>
            </div>
            <div className="flex justify-between text-[15px] py-[12px] border-t-2 border-rule mt-[4px]">
              <span className="font-[700] text-ink">{mp.paymentCard.total}</span>
              <span className="text-[18px] font-[700] text-crit">{totalDue == null ? "—" : formatMoney(totalDue)}</span>
            </div>
          </div>

          <div className="bg-surface border border-rule rounded-[10px] p-[22px_24px] mb-[20px]">
            <div className="text-[15px] font-[700] mb-[4px] text-ink">{mp.actionCard.title}</div>
            <div className="text-[13px] text-ink-3 mb-[18px]">{mp.actionCard.sub}</div>
            <button type="button" disabled className="w-full py-[14px] bg-[#dc2626] text-white border-none rounded-[6px] text-[15px] font-[800] mb-[10px] opacity-60 cursor-not-allowed">
              {t.messages.comingSoon}
            </button>
            <button className="w-full py-[12px] bg-surface text-accent border-2 border-rule-strong rounded-[6px] text-[13px] font-[700] cursor-pointer hover:bg-accent-soft transition-colors">
              {mp.actionCard.contactBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-surface border border-amber rounded-[10px] p-[20px_24px] animate-in fade-in duration-300 mb-[20px]">
          <div className="text-[14px] font-[700] text-amber mb-[12px]">{mp.lenderAction.title}</div>
          <div className="flex flex-col gap-[8px]">
            {mp.lenderAction.options.map((opt: any, idx: number) => (
              <div key={idx} className="p-[12px_16px] border border-rule rounded-[8px] text-[13px] text-ink-2 cursor-pointer hover:border-accent hover:bg-accent-soft hover:text-accent group transition-all">
                <strong className="block font-[700] text-ink mb-[2px] group-hover:text-accent transition-colors">{opt.title}</strong>
                {opt.desc}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="text-[13px] text-ink-3 mb-[12px] mt-[4px]">{mp.timeline.title}</div>
      <div className="flex flex-col gap-0 mb-[20px]">
        {schedule.length === 0 ? (
          <p className="text-[13px] text-ink-3">{contractId ? t.messages.loading : "—"}</p>
        ) : schedule.map((row) => (
          <div key={row.id} className="flex gap-[14px] border-b border-rule py-[12px] last:border-0">
            <div className="flex-1">
              <div className="text-[13px] font-[700] text-ink">{formatIsoDate(row.dueDate, lang)} · {row.status}</div>
              <div className="text-[12px] text-ink-2 mt-[4px]">{formatMoney(row.totalDue)} · {formatMoney(row.lateFeeAssessed)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MissedPaymentPage() {
  return (
    <SiteShell isDashboard={true}>
      <Suspense fallback={<div className="p-8 text-ink-3">Cargando vista...</div>}>
        <MissedPaymentContent />
      </Suspense>
    </SiteShell>
  );
}