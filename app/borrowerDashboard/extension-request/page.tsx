"use client";

import { apiFetch } from "@/app/lib/apiFetch";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { notify } from "@/app/components/ambos/Toast";
import { extensionFeeAmount, formatUsd } from "@/app/config/fees";

function ExtensionRequestContent() {
  const { t } = useSite();
  const ex = t.extensionRequest;
  const searchParams = useSearchParams();
  const router = useRouter();
  const contractId = searchParams?.get("contractId");

  const [contract, setContract] = useState<any>(null);
  const [reason, setReason] = useState("");
  const [checks, setChecks] = useState([false, false, false, false, false]);
  const [signature, setSignature] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Obtener contrato real si hay ID
  useEffect(() => {
    if (contractId) {
      const fetchContract = async () => {
        try {
          const res = await apiFetch(API_ROUTES.contracts.byId(contractId));
          const json = await res.json();
          if (json.success) setContract(json.data);
        } catch (e) {
          console.error("No se pudo cargar el contrato:", e);
        }
      };
      fetchContract();
    }
  }, [contractId]);

  const toggleCheck = (index: number) => {
    const newChecks = [...checks];
    newChecks[index] = !newChecks[index];
    setChecks(newChecks);
  };

  const allChecked = checks.every(Boolean);

  const handleSubmit = async () => {
    if (!allChecked || !signature.trim()) return;
    
    setIsSubmitting(true);
    try {
      // Mock de envío a endpoint de solicitud de extensiones (pendiente en backend)
      // await fetch(`/api/contracts/${contractId}/extension-requests`, { method: "POST" ... })
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      notify("success", t.forms.toasts.extensionRequested);
      router.push("/borrowerDashboard");
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Mocks o datos del contrato
  const address = contract?.property?.addressLine1 || "3802 University Cove, Memphis TN 38127";
  const maturityDate = contract?.currentTerms?.maturityDate ? new Date(contract.currentTerms.maturityDate).toLocaleDateString() : "September 22, 2027";
  const lenderName = contract?.lenderCompany?.companyName || "Moore Capital LLC";
  const balanceNum = contract?.currentPrincipalBalance != null ? Number(contract.currentPrincipalBalance) : null;
  const pmlExtensionFee = extensionFeeAmount(Number.isFinite(balanceNum) ? balanceNum : null);
  const balance = balanceNum != null && Number.isFinite(balanceNum) ? formatUsd(balanceNum) : "—";
  const rate = contract?.currentTerms?.interestRate ? `${contract.currentTerms.interestRate}% IO (360-day year)` : "11.5% IO (360-day year)";
  const monthlyPayment = contract?.currentTerms?.calculatedMonthlyPayment ? `$${contract.currentTerms.calculatedMonthlyPayment.toLocaleString()}` : "$1,104.17";

  return (
    <div className="max-w-[720px] animate-in fade-in duration-300 font-sans">
      
      <div className="text-[22px] font-[800] text-ink mb-[4px]">
        {ex.title}
      </div>
      <div className="text-[13px] text-ink-3 mb-[24px]">
        {ex.subtitle.replace("{address}", address).replace("{date}", maturityDate)}
      </div>

      <div className="bg-amber-soft border-2 border-[#f59e0b] rounded-[10px] p-[18px_22px] mb-[22px] flex items-center gap-[14px]">
        <div className="w-[38px] h-[38px] bg-[#f59e0b] rounded-[8px] flex items-center justify-center shrink-0">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="7.5" stroke="#fff" strokeWidth="1.5"/>
            <path d="M9 5v4l2.5 2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="text-[14px] font-[800] text-amber">
            {ex.maturityBanner.title.replace("{date}", maturityDate)}
          </div>
          <div className="text-[12px] text-amber mt-[2px] leading-[1.6]">
            {ex.maturityBanner.sub}
          </div>
        </div>
      </div>

      <div className="bg-surface border border-rule rounded-[10px] p-[20px_22px] mb-[20px]">
        <div className="text-[14px] font-[700] text-ink mb-[12px]">
          {ex.loanCard.title}
        </div>
        <div className="flex justify-between text-[13px] py-[7px] border-b border-bg">
          <span className="text-ink-3">{ex.loanCard.property}</span>
          <span className="font-[700] text-ink">{address}</span>
        </div>
        <div className="flex justify-between text-[13px] py-[7px] border-b border-bg">
          <span className="text-ink-3">{ex.loanCard.lender}</span>
          <span className="font-[700] text-ink">{lenderName}</span>
        </div>
        <div className="flex justify-between text-[13px] py-[7px] border-b border-bg">
          <span className="text-ink-3">{ex.loanCard.balance}</span>
          <span className="font-[700] text-ink">{balance}</span>
        </div>
        <div className="flex justify-between text-[13px] py-[7px] border-b border-bg">
          <span className="text-ink-3">{ex.loanCard.rate}</span>
          <span className="font-[700] text-ink">{rate}</span>
        </div>
        <div className="flex justify-between text-[13px] py-[7px] border-b border-bg">
          <span className="text-ink-3">{ex.loanCard.currentMaturity}</span>
          <span className="font-[700] text-amber">{maturityDate}</span>
        </div>
        <div className="flex justify-between text-[13px] py-[7px]">
          <span className="text-ink-3">{ex.loanCard.monthlyPayment}</span>
          <span className="font-[700] text-ink">{monthlyPayment}</span>
        </div>
      </div>

      <div className="bg-surface border border-rule rounded-[10px] p-[24px] mb-[20px]">
        <div className="text-[15px] font-[700] text-ink mb-[4px]">
          {ex.requestCard.title}
        </div>
        <div className="text-[13px] text-ink-3 mb-[20px] leading-[1.6]">
          {ex.requestCard.sub}
        </div>

        <div className="bg-accent-soft border-2 border-accent rounded-[10px] p-[18px_22px] mb-[18px] flex items-center gap-[24px] flex-wrap md:flex-nowrap">
          <div className="flex-1">
            <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {ex.requestCard.termDisplay.termLabel}
            </div>
            <div className="text-[18px] font-[800] text-accent mt-[3px]">12 months</div>
            <div className="text-[11px] text-ink-3 mt-[2px]">{ex.requestCard.termDisplay.termNote}</div>
          </div>
          <div className="hidden md:block w-[1px] h-[50px] bg-rule-strong shrink-0"></div>
          <div className="text-center">
            <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">{ex.requestCard.termDisplay.rate}</div>
            <div className="text-[18px] font-[800] text-accent mt-[3px]">11.5%</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">{ex.requestCard.termDisplay.monthly}</div>
            <div className="text-[18px] font-[800] text-accent mt-[3px]">{monthlyPayment}</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">{ex.requestCard.termDisplay.newMaturity}</div>
            <div className="text-[18px] font-[800] text-accent mt-[3px]">Sept 22, 2028</div>
          </div>
        </div>

        <div className="mb-[14px]">
          <label className="block text-[11px] font-[700] text-ink-3 mb-[5px] uppercase tracking-[0.4px]">
            {ex.requestCard.reasonLabel}
          </label>
          <textarea 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={ex.requestCard.reasonPh}
            className="w-full p-[10px_12px] border border-rule rounded-[6px] text-[13px] outline-none text-ink h-[90px] resize-none focus:border-accent"
          ></textarea>
        </div>

        <div className="bg-bg border border-rule rounded-[8px] p-[12px_16px] text-[12px] text-ink-2 leading-[1.7] mb-[14px]">
          {ex.requestCard.noteBox}
        </div>

        <div className="bg-accent-soft border border-rule-strong rounded-[8px] p-[14px_16px] mb-[16px]">
          <div className="flex justify-between text-[13px] py-[5px]">
            <span className="text-ink-2">{ex.requestCard.feeSummary.newMaturity}</span>
            <span className="font-[700] text-accent">December 22, 2027</span>
          </div>
          <div className="flex justify-between text-[13px] py-[5px]">
            <span className="text-ink-2">{ex.requestCard.feeSummary.addMonths}</span>
            <span className="font-[700] text-accent">3 months</span>
          </div>
          <div className="flex justify-between text-[13px] py-[5px]">
            <span className="text-ink-2">{ex.requestCard.feeSummary.monthlyContinues}</span>
            <span className="font-[700] text-accent">{monthlyPayment}/mo</span>
          </div>
        </div>

        <div className="text-[10px] font-[700] uppercase tracking-[0.6px] text-ink-3 mb-[10px] mt-[22px]">
          {ex.requestCard.extFeeBox.sectionTitle}
        </div>
        
        <div className="bg-brand-dark rounded-[10px] p-[18px_20px] mb-[12px]">
          <div className="text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3 mb-[12px]">
            {ex.requestCard.extFeeBox.title}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-[4px] sm:gap-[10px] py-[8px] border-b border-white/5">
            <span className="text-[13px] text-ink-3 flex-1">{ex.requestCard.extFeeBox.pmlFee}</span>
            <span className="text-[14px] font-[800] text-white min-w-[80px] sm:text-right">{pmlExtensionFee == null ? "—" : formatUsd(pmlExtensionFee)}</span>
            <span className="text-[10px] text-accent sm:min-w-[180px] sm:text-right">{ex.requestCard.extFeeBox.pmlFeeNote}</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-[4px] sm:gap-[10px] py-[8px] border-b border-white/5">
            <span className="text-[13px] text-ink-3 flex-1">{ex.requestCard.extFeeBox.lenderFee}</span>
            <span className="text-[14px] font-[800] text-white min-w-[80px] sm:text-right">$1,150.00</span>
            <span className="text-[10px] text-accent sm:min-w-[180px] sm:text-right">{ex.requestCard.extFeeBox.lenderFeeNote}</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-[4px] sm:gap-[10px] py-[8px]">
            <span className="text-[13px] text-ink-3 flex-1">{ex.requestCard.extFeeBox.achFee}</span>
            <span className="text-[14px] font-[800] text-white min-w-[80px] sm:text-right">$25.00</span>
            <span className="text-[10px] text-accent sm:min-w-[180px] sm:text-right">{ex.requestCard.extFeeBox.achFeeNote}</span>
          </div>
          <div className="flex justify-between items-center border-t-2 border-white/15 mt-[10px] pt-[12px]">
            <span className="text-[13px] font-[700] text-ink-3">{ex.requestCard.extFeeBox.totalLabel}</span>
            <span className="text-[22px] font-[800] text-white">{pmlExtensionFee == null ? "—" : formatUsd(pmlExtensionFee)}</span>
          </div>
        </div>

        <div className="text-[12px] text-ink-2 bg-bg border border-rule rounded-[7px] p-[10px_14px] mb-[16px] leading-[1.7]">
          {ex.requestCard.feeNoteBox}
        </div>

        <div className="bg-bg border border-rule rounded-[10px] p-[20px_22px] mb-[14px]">
          <div className="text-[13px] font-[800] text-ink mb-[14px]">
            {ex.requestCard.esign.title}
          </div>
          <div className="flex flex-col gap-[10px] mb-[18px]">
            {ex.requestCard.esign.checks.map((text: string, i: number) => (
              <label key={i} className="flex gap-[10px] text-[12px] text-ink-2 leading-[1.7] cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={checks[i]}
                  onChange={() => toggleCheck(i)}
                  className="w-[16px] h-[16px] accent-accent shrink-0 mt-[2px] cursor-pointer"
                />
                <span dangerouslySetInnerHTML={{ __html: text }}></span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-[12px] mb-[12px]">
            <div>
              <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-[5px]">
                {ex.requestCard.esign.sigLabel}
              </div>
              <input 
                type="text" 
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder={ex.requestCard.esign.sigPh} 
                className="w-full p-[9px_12px] border border-rule rounded-[6px] text-[13px] outline-none text-ink border-b-[2px] focus:border-b-accent"
              />
            </div>
            <div>
              <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-[5px]">
                {ex.requestCard.esign.dateLabel}
              </div>
              <input 
                type="text" 
                value={new Date().toLocaleDateString()} 
                className="w-full p-[9px_12px] border border-rule rounded-[6px] text-[13px] outline-none text-ink border-b-[2px] bg-transparent" 
                readOnly 
              />
            </div>
          </div>
          
          <div className="text-[11px] text-ink-3 leading-[1.7] italic">
            {ex.requestCard.esign.note}
          </div>
        </div>

        <button 
          onClick={handleSubmit}
          disabled={!allChecked || !signature.trim() || isSubmitting}
          className="w-full p-[13px] bg-accent text-white border-none rounded-[6px] text-[14px] font-[700] cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? ex.requestCard.submitting : ex.requestCard.submitBtn}
        </button>
      </div>

    </div>
  );
}

export default function ExtensionRequestPage() {
  return (
    <SiteShell isDashboard={true}>
      <Suspense fallback={<div className="p-8 text-ink-3">Cargando vista...</div>}>
        <ExtensionRequestContent />
      </Suspense>
    </SiteShell>
  );
}