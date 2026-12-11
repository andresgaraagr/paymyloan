"use client";

import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch } from "@/app/lib/apiFetch";
import { useParams, usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { notify } from "@/app/components/ambos/Toast";
import { apiErrorText } from "@/app/lib/liveCopy";

interface FeeItem {
  id: string;
  category: string;
  code: string;
  label: string;
  computedAmount: number | string;
}

interface ContractData {
  id: string;
  contractNumber: string;
  status: string;
  loanStartDate: string | null;
  lenderCompany?: { companyName: string; contactEmail: string | null; contactPhone: string | null };
  loanRequest?: { projectType: string } | null;
  property: {
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    propertyType: string;
    afterRepairValue?: number;
  };
  currentTerms: {
    id: string;
    principalAmount: number | string;
    interestRate: number | string;
    amortizationTermMonths: number;
    structure: string;
    calculatedMonthlyPayment: number | string | null;
    maturityDate?: string;
    status: string;
    dayCountConvention: string;
    firstPaymentDate: string;
    lateFeeType: string;
    lateFeeAmount: number | string;
    gracePeriodDays: number;
    feeItems: FeeItem[];
  } | null;
  borrowers?: {
    borrowerProfileId: string;
    isPrimary: boolean;
    borrowerProfile?: {
      user?: {
        name: string;
      }
    }
  }[];
}

// Sin nombre propio el back guarda el código como etiqueta de la tarifa.
const FEE_NAMES: Record<string, [es: string, en: string]> = {
  ORIGINATION_POINTS: ["Puntos de originación", "Origination points"],
  PROCESSING: ["Tarifa de procesamiento", "Processing fee"],
  UNDERWRITING: ["Tarifa de underwriting", "Underwriting fee"],
  DOC_PREP: ["Preparación de documentos", "Document preparation"],
};

export default function CommitmentLetterDocPage() {
  return <CommitmentLetterDocContent />;
}

function CommitmentLetterDocContent() {
  const params = useParams();
  const contractId = params?.id as string;
  const { t, lang } = useSite();
  const doc = t.commitmentLetterDoc;
  // El admin ve este mismo documento en su panel.
  const isAdmin = usePathname().startsWith("/adminDashboard");
  const contractHref = isAdmin ? `/adminDashboard/deals/${contractId}` : `/lenderDashboard/contracts/${contractId}`;

  const [contract, setContract] = useState<ContractData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  // Referencia al contenedor del documento para generar el PDF
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchContract() {
      if (!contractId) return;
      try {
        const response = await apiFetch(API_ROUTES.contracts.byId(contractId));

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: Error al cargar contrato`);
        }

        const json = await response.json();
        if (json.success) {
          setContract(json.data);
        } else {
          throw apiErrorFromBody(json, response.status);
        }
      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchContract();
  }, [contractId]);

  // Manejador para impresion nativa del navegador
  const handlePrint = () => {
    window.print();
  };

  // Manejador para descarga de PDF
  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;
    setIsGeneratingPDF(true);
    
    try {
      // Importacion dinamica para evitar errores con SSR en Next.js
      // @ts-ignore
      const html2pdf = (await import("html2pdf.js")).default;
      
      const opt = {
        margin: [10, 0, 10, 0] as [number, number, number, number], // Margenes: top, right, bottom, left
        filename: `${doc.title}_${contract?.contractNumber || contractId}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: {
          unit: 'mm' as const,
          format: 'letter' as const,
          orientation: 'portrait' as const,
        },
      };
      
      await html2pdf().set(opt).from(contentRef.current).save();
    } catch (err) {
      console.error("Error generating PDF:", err);
      notify("error", t.forms.toasts.pdfError);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Formateadores
  const formatCurrency = (amount: number | string | null | undefined) => {
    if (amount == null) return "N/D";
    return Number(amount).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    });
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/D";
    return new Date(dateString).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    });
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-bg"><p className="text-ink-3">Cargando documento...</p></div>;
  }

  if (error || !contract || !contract.currentTerms) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-6">
        <div className="w-full max-w-md rounded-2xl border border-rule bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-soft text-amber">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-bold tracking-tight text-ink">{doc.errorState.title}</h2>
          <p className="mb-6 text-sm text-ink-3">
            {error || doc.errorState.desc}
          </p>
          
          <div className="mb-8 flex flex-col gap-3 text-left">
            <div className="rounded-xl border border-rule bg-surface-2 p-4 text-sm text-ink-2">
              <strong className="mb-1 block text-ink">{doc.errorState.reason1Title}</strong>
              {doc.errorState.reason1Desc}
            </div>
            <div className="rounded-xl border border-rule bg-surface-2 p-4 text-sm text-ink-2">
              <strong className="mb-1 block text-ink">{doc.errorState.reason2Title}</strong>
              {doc.errorState.reason2Desc}
            </div>
          </div>
          <Link 
            href={contract ? contractHref : isAdmin ? "/adminDashboard/deals" : "/lenderDashboard/contracts"} 
            className="inline-flex w-full items-center justify-center rounded-lg bg-accent px-5 py-3.5 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90 shadow-sm"
          >
            {contract ? doc.errorState.btnContract : doc.errorState.btnAll}
          </Link>
        </div>
      </div>
    );
  }

  // Datos calculados
  const primaryBorrower = contract.borrowers?.find(b => b.isPrimary) || contract.borrowers?.[0];
  const borrowerName = primaryBorrower?.borrowerProfile?.user?.name || "N/D";
  const propertyAddress = `${contract.property.addressLine1}, ${contract.property.city}, ${contract.property.state} ${contract.property.postalCode || ""}`;
  
  const feeItems = contract.currentTerms.feeItems || [];
  const totalFees = feeItems.reduce((sum, item) => sum + Number(item.computedAmount), 0);
  
  const terms = contract.currentTerms;
  const es = lang === "es";
  const arv = Number(contract.property.afterRepairValue || 0);
  const principal = Number(terms.principalAmount);
  const ltv = arv > 0 ? `${((principal / arv) * 100).toFixed(1)}%` : "N/D";

  const lenderName = contract.lenderCompany?.companyName || "N/D";
  const lenderContact = [contract.lenderCompany?.contactEmail, contract.lenderCompany?.contactPhone].filter(Boolean).join(" · ") || "N/D";
  const interestOnly = terms.structure === "INTEREST_ONLY";
  const yearDays = terms.dayCountConvention === "ACTUAL_365" ? 365 : 360;
  const lateFee = terms.lateFeeType === "PERCENTAGE" ? `${Number(terms.lateFeeAmount)}%` : formatCurrency(terms.lateFeeAmount);
  const marketplaceFee = feeItems.find((fee) => fee.code === "MARKETPLACE_CONNECTION");
  const conditions = doc.conditionsList.filter((c) => arv > 0 || !c.includes("{arv}")).map((c) => c.replace("{arv}", formatCurrency(arv)));
  // Firma electrónica: el lender al emitir la carta, el borrower al aceptarla.
  const lenderSigned = terms.status !== "DRAFT";
  const borrowerSigned = terms.status === "ACCEPTED";
  const pendingSignature = (
    <span className="absolute bottom-[4px] left-0 text-[11px] italic text-[#aab7c4]">{es ? "Pendiente de firma" : "Pending signature"}</span>
  );

  return (
    // Agregamos clases de impresion (print:*) para limpiar la vista en papel/PDF nativo
    <div className="min-h-screen bg-bg p-[32px_16px] font-sans print:bg-white print:p-0">
      <div className="mx-auto w-full max-w-[680px] print:max-w-full">
        
        {/* Top Actions - Ocultos al imprimir */}
      <div className="mb-[16px] flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center print:hidden">
        <div className="flex w-full items-center justify-between sm:w-auto sm:justify-start sm:gap-4">
            <Link href={contractHref} className="text-[12px] font-[600] text-[#8898aa] hover:text-[#635bff] transition-colors">
              &larr; {lang === "es" ? "Volver al contrato" : "Back to contract"}
            </Link>
          </div>
          <div className="flex w-full gap-[8px] sm:w-auto">
            <button onClick={handlePrint} className="flex-1 cursor-pointer rounded-[6px] border border-[#e6ebf1] bg-white px-[14px] py-[7px] text-[12px] font-[600] text-[#425466] transition-colors hover:bg-[#f6f9fc] sm:flex-none">
              {doc.print}
            </button>
            <button onClick={handleDownloadPDF} disabled={isGeneratingPDF} className="flex-1 cursor-pointer rounded-[6px] border-none bg-[#0a2540] px-[14px] py-[7px] text-[12px] font-[700] text-white transition-colors hover:bg-[#153457] disabled:opacity-50 sm:flex-none">
              {isGeneratingPDF ? (lang === "es" ? "Procesando..." : "Processing...") : doc.download}
            </button>
          </div>
        </div>

        {/* Document Wrapper - Este es el contenedor que se capturara para el PDF */}
        <div ref={contentRef} className="overflow-hidden rounded-[10px] border border-[#e6ebf1] bg-white shadow-sm print:border-none print:shadow-none">
          
          {/* Document Header */}
          <div className="flex items-center justify-between bg-[#0a2540] p-[28px_40px] print:!bg-[#0a2540]">
            <div className="text-[18px] font-[800] tracking-[-0.3px] text-white">
              PayMy<span className="text-[#635bff]">Loan</span>.ai
            </div>
            <div className="text-[11px] font-[700] uppercase tracking-[0.8px] text-[#8898aa]">
              {doc.docType}
            </div>
          </div>

          {/* Document Body */}
          <div className="p-[40px]">
            <div className="mb-[6px] text-center text-[20px] font-[800] tracking-[-0.3px] text-[#0a2540]">
              {doc.title}
            </div>
            <div className="mb-[32px] text-center text-[12px] text-[#8898aa]">
              {doc.subtitle}
            </div>

            {/* Section: Parties */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.parties}
              </div>
              <div className="grid grid-cols-2 gap-[10px]">
                <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{doc.labels.lender}</div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{lenderName}</div>
                </div>
                <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{es ? "Contacto del prestamista" : "Lender contact"}</div>
                  <div className="break-words text-[13px] font-[700] text-[#0a2540]">{lenderContact}</div>
                </div>
                <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{doc.labels.borrower}</div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{borrowerName}</div>
                </div>
                <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{doc.labels.borrowerSig}</div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{borrowerName}</div>
                </div>
              </div>
            </div>

            {/* Section: Property */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.property}
              </div>
              <div className="grid grid-cols-2 gap-[10px]">
                <div className="col-span-2 rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{doc.labels.address}</div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{propertyAddress}</div>
                </div>
                <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                  <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{doc.labels.propType}</div>
                  <div className="text-[13px] font-[700] text-[#0a2540] capitalize">{contract.property.propertyType.replace(/_/g, " ")}</div>
                </div>
                {contract.loanRequest && (
                  <div className="rounded-[7px] bg-[#f6f9fc] p-[10px_14px] print:bg-[#f6f9fc]">
                    <div className="mb-[3px] text-[10px] font-[700] uppercase tracking-[0.4px] text-[#aab7c4]">{es ? "Tipo de proyecto" : "Project type"}</div>
                    <div className="text-[13px] font-[700] capitalize text-[#0a2540]">{contract.loanRequest.projectType.replace(/_/g, " ").toLowerCase()}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Section: Loan Terms */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.terms}
              </div>
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-[#f0f4f8]">
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{doc.labels.loanAmount}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{formatCurrency(principal)}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{doc.labels.interestRate}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{Number(terms.interestRate)}% {es ? `anual (año de ${yearDays} días)` : `per annum (${yearDays}-day year)`}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{es ? "Pago mensual" : "Monthly payment"}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{formatCurrency(terms.calculatedMonthlyPayment)} {interestOnly ? doc.values.io : es ? "(capital + interés)" : "(principal + interest)"}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{doc.labels.term}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{terms.amortizationTermMonths} {es ? "meses" : "months"}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{es ? "Inicio (desembolso)" : "Start (disbursement)"}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{contract.loanStartDate ? formatDate(contract.loanStartDate) : es ? "Por definir" : "To be defined"}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{es ? "Primer pago" : "First payment"}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{formatDate(terms.firstPaymentDate)}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{doc.labels.maturity}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{formatDate(contract.currentTerms.maturityDate)}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{es ? "Cargo por mora" : "Late fee"}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{lateFee} {es ? `tras ${terms.gracePeriodDays} días de gracia` : `after a ${terms.gracePeriodDays}-day grace period`}</td>
                  </tr>
                  <tr>
                    <td className="w-[45%] py-[9px] text-[13px] align-top text-[#8898aa]">{doc.labels.ltv}</td>
                    <td className="py-[9px] text-[13px] font-[700] align-top text-[#0a2540]">{ltv}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section: Fees */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.fees}
              </div>
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-[#f0f4f8]">
                  {feeItems.map((fee) => (
                    <tr key={fee.id}>
                      <td className="py-[8px] text-[13px] text-[#0a2540]">{fee.label === fee.code ? (FEE_NAMES[fee.code]?.[es ? 0 : 1] ?? fee.label) : fee.label}</td>
                      <td className="py-[8px] text-right text-[13px] font-[700] text-[#0a2540]">{formatCurrency(fee.computedAmount)}</td>
                    </tr>
                  ))}
                  {feeItems.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-[8px] text-[13px] text-[#8898aa] text-center">{es ? "No hay tarifas registradas" : "No fees recorded"}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="pt-[12px] pb-[8px] text-[14px] font-[800] text-[#0a2540] border-none">{doc.labels.totalFees}</td>
                    <td className="pt-[12px] pb-[8px] text-right text-[14px] font-[800] text-[#0a2540] border-none">{formatCurrency(totalFees)}</td>
                  </tr>
                </tbody>
              </table>
              {marketplaceFee && (
                <div className="mt-[14px] rounded-[7px] border border-[#c7c4ff] bg-[#f0efff] p-[12px_14px] text-[12px] leading-[1.6] text-[#635bff] print:bg-[#f0efff]">
                  {doc.pmlFeeNote.replace("{amount}", formatCurrency(marketplaceFee.computedAmount))}
                </div>
              )}
            </div>

            {/* Section: Conditions */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.conditions}
              </div>
              <ul className="list-none p-0">
                {conditions.map((condition, i) => (
                  <li key={i} className="flex gap-[8px] border-b border-[#f6f9fc] py-[6px] text-[13px] leading-[1.6] text-[#425466]">
                    <span className="shrink-0 font-[700] text-[#635bff]">·</span>
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section: Agreement */}
            <div className="mb-[28px]">
              <div className="mb-[14px] border-b-2 border-[#f0efff] pb-[6px] text-[11px] font-[700] uppercase tracking-[0.7px] text-[#635bff]">
                {doc.sections.agreement}
              </div>
              {doc.agreementTexts.map((text, i) => (
                <p key={i} className="mb-[10px] text-[13px] leading-[1.8] text-[#425466]">
                  {text}
                </p>
              ))}
            </div>

            {/* Signatures */}
            <div className="mt-[32px] border-t-2 border-[#e6ebf1] pt-[28px]">
              <div className="grid grid-cols-1 gap-[32px] sm:grid-cols-2">
                <div>
                  <div className="mb-[20px] text-[10px] font-[700] uppercase tracking-[0.6px] text-[#aab7c4]">
                    {doc.labels.lenderSigRole}
                  </div>
                  <div className="relative mb-[6px] h-[40px] border-b-[1.5px] border-[#0a2540]">
                    {lenderSigned ? (
                      <span className="absolute bottom-[4px] left-0 text-[11px] font-[700] italic text-[#635bff]">
                        {doc.values.esignedBy} {lenderName}
                      </span>
                    ) : pendingSignature}
                  </div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{lenderName}</div>
                  <div className="text-[11px] text-[#8898aa]">{doc.labels.lender}</div>
                </div>
                <div>
                  <div className="mb-[20px] text-[10px] font-[700] uppercase tracking-[0.6px] text-[#aab7c4]">
                    {doc.labels.borrowerSigRole}
                  </div>
                  <div className="relative mb-[6px] h-[40px] border-b-[1.5px] border-[#0a2540]">
                    {borrowerSigned ? (
                      <span className="absolute bottom-[4px] left-0 text-[11px] font-[700] italic text-[#635bff]">
                        {doc.values.esignedBy} {borrowerName}
                      </span>
                    ) : pendingSignature}
                  </div>
                  <div className="text-[13px] font-[700] text-[#0a2540]">{borrowerName}</div>
                  <div className="text-[11px] text-[#8898aa]">{es ? "Prestatario principal" : "Primary borrower"}</div>
                </div>
              </div>
            </div>

          </div>

          {/* Document Footer */}
          <div className="border-t border-[#e6ebf1] bg-[#f6f9fc] p-[16px_40px] text-center text-[10px] leading-[1.8] text-[#aab7c4] print:bg-[#f6f9fc]">
            {doc.values.footerGen} · {doc.values.footerId} {contract.contractNumber} · {doc.values.footerLegal}<br />
            PayMyLoan LLC · {doc.values.footerTag} · paymyloan.ai
          </div>

        </div>
      </div>
    </div>
  );
}