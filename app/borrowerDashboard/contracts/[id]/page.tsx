"use client";

import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch, cerrarSesion } from "@/app/lib/apiFetch";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import DocumentVault from "@/app/components/ambos/DocumentVault";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { notify } from "@/app/components/ambos/Toast";
import { apiErrorText } from "@/app/lib/liveCopy";


// Interfaces basadas en la respuesta del backend
interface ContractData {
  id: string;
  contractNumber: string;
  status: string;
  property: {
    addressLine1: string;
    city: string;
    state: string;
  };
  currentTerms?: {
    principalAmount: number | string;
    interestRate: number | string;
    amortizationTermMonths: number;
    structure: string;
    calculatedMonthlyPayment: number | string | null;
    maturityDate?: string;
    status: string;
  };
  loanRequest?: { id: string } | null;
  lenderCompany?: {
    companyName: string;
  };
  borrowers?: {
    isPrimary: boolean;
    borrowerProfile?: {
      user?: {
        name: string;
      };
    };
  }[];
}

interface PaymentData {
  id: string;
  sequenceNumber: number;
  dueDate: string;
  status: string;
  totalDue: number | string;
  principalDue: number | string;
  interestDue: number | string;
  projectedRemainingBalance: number | string;
}

function ContractDetailContent() {
  const params = useParams();
  const contractId = params?.id as string;
  
  const { t, lang } = useSite();
  const cd = t.contractDetail;

  const [contract, setContract] = useState<ContractData | null>(null);
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Paginacion
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    async function fetchContractDetails() {
      if (!contractId) return;

      try {
        // Obtenemos los detalles del contrato
        const contractRes = await apiFetch(API_ROUTES.contracts.byId(contractId));
        
        if (!contractRes.ok) {
          if (contractRes.status === 401 || contractRes.status === 403) {
            cerrarSesion();
            return;
          }
          throw new Error(`HTTP ${contractRes.status}: ${cd.errorFetch}`);
        }
        
        const contractJson = await contractRes.json();
        if (contractJson.success) {
          setContract(contractJson.data);
        } else {
          throw apiErrorFromBody(contractJson, contractRes.status, cd.errorFetch);
        }

        // Intentamos cargar el calendario de pagos (schedule) si el endpoint existe
        try {
          const scheduleRes = await apiFetch(API_ROUTES.contracts.schedule(contractId));
          if (scheduleRes.ok) {
            const scheduleJson = await scheduleRes.json();
            if (scheduleJson.success && Array.isArray(scheduleJson.data)) {
              setPayments(scheduleJson.data);
            }
          }
        } catch (scheduleErr) {
          console.error("No se pudo cargar el historial de pagos", scheduleErr);
        }

      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }

    fetchContractDetails();
  }, [contractId, cd.errorAuth, cd.errorFetch, cd.errorNetwork]);

  // Formateadores
  const formatCurrency = (amount: number | string | null | undefined) => {
    if (amount == null) return "N/D";
    return Number(amount).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    });
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/D";
    return new Date(dateString).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    });
  };

  const getStatusStyle = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'paid': return 'text-green-600 theme-dark:text-green-400';
      case 'pending': return 'text-amber';
      case 'late': return 'text-red-600 font-black flex items-center gap-1 bg-red-100 px-2 py-0.5 rounded';
      case 'partially_paid': return 'text-blue-500';
      default: return 'text-ink';
    }
  };

  // Determina si el contrato esta activo y vence en <= 60 dias
  const isWithin60Days = () => {
  if (contract?.status !== "ACTIVE" && contract?.status !== "DELINQUENT") return false;
  if (!contract?.currentTerms?.maturityDate) return false;

  const maturity = new Date(contract.currentTerms.maturityDate);
  const today = new Date();
  const diffTime = maturity.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays <= 60;
  };

  const isLatePayment = () => {
  return ["DELINQUENT", "RETURNED_PAYMENT", "LATE"].includes(contract?.status || "");
  };


  // Logica de paginacion local (el backend podria paginar en un futuro)
  const totalPages = Math.max(1, Math.ceil(payments.length / itemsPerPage));
  const currentPayments = payments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

if (isLoading) {
    return (
      <div className="flex p-10 items-center justify-center">
        <p className="text-ink-3">{cd.loading}</p>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="animate-in fade-in duration-300 flex flex-col items-center justify-center py-12">
        <p className="text-crit mb-4">{error || cd.errorNotFound}</p>
        <Link href="/borrowerDashboard/contracts" className="text-accent font-bold">&larr; {cd.back}</Link>
      </div>
    );
  }

  // Liquidacion, draw y extension solo existen con el contrato activo (en mora sigue activo).
  const isActive = ["ACTIVE", "DELINQUENT"].includes(contract.status);
  const inactive = isActive ? "" : " pointer-events-none cursor-not-allowed opacity-60";

  // Extraer datos reales usando las APIs del contrato y los diccionarios 
  const primaryBorrower = contract.borrowers?.find(b => b.isPrimary)?.borrowerProfile?.user?.name || cd.borrowerFallback;
  const lenderName = contract.lenderCompany?.companyName || cd.lenderFallback;

  return (
    <div className="animate-in fade-in duration-300">
      <div className="w-full">
        
        <header className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-[28px] font-[900] tracking-tight text-ink">
              {contract.property.addressLine1}
            </h1>
            <p className="mt-[4px] text-[14px] text-ink-3">
              {cd.title}: {contract.contractNumber} &middot; {contract.property.city}, {contract.property.state}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={isActive ? `/borrowerDashboard/contracts/${contract.id}/payoff` : "#"} aria-disabled={!isActive} tabIndex={isActive ? undefined : -1} className={`inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90${inactive}`}>
              {t.dashboardBorrower.actions.payoff}
            </Link>
            {/* Boton conectado a la pagina existente de draw-request */}
            <Link href={isActive ? `/borrowerDashboard/draw-request?contractId=${contract.id}` : "#"} aria-disabled={!isActive} tabIndex={isActive ? undefined : -1} className={`inline-flex items-center justify-center rounded-lg border border-rule-strong bg-surface px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-accent hover:text-accent shadow-sm${inactive}`}>
              {t.dashboardBorrower.actions.drawRequest}
            </Link>
            {/* Boton para solicitar extension */}
            <Link href={isActive ? `/borrowerDashboard/extension-request?contractId=${contract.id}` : "#"} aria-disabled={!isActive} tabIndex={isActive ? undefined : -1} className={`inline-flex items-center justify-center rounded-lg border border-rule-strong bg-surface px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-accent hover:text-accent shadow-sm${inactive}`}>
              {t.dashboardBorrower.actions.extensionRequest}
            </Link>
            {/* Boton dinamico para pagos atrasados */}
            <Link 
              href={isLatePayment() ? `/borrowerDashboard/missed-payment?contractId=${contract.id}` : "#"} 
              aria-disabled={!isLatePayment()}
              className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-bold shadow-sm transition-all ${
                isLatePayment() 
                  ? "bg-crit text-white hover:opacity-90" 
                  : "border border-rule-strong bg-surface text-ink-3 opacity-60 cursor-not-allowed pointer-events-none"
              }`}
            >
              {t.dashboardBorrower.actions.resolveLate}
            </Link>
          </div>
        </header>

        <div className={`mb-8 flex flex-col justify-between gap-4 rounded-xl border p-5 md:flex-row md:items-center transition-colors ${
          isWithin60Days() 
            ? "border-amber/30 bg-amber-soft" 
            : "border-rule bg-surface-2 opacity-80"
        }`}>
          <div>
            <h3 className={`text-[15px] font-bold ${isWithin60Days() ? "text-amber" : "text-ink-3"}`}>
              {t.extensionRequest.maturityBanner.title.replace("{date}", formatDate(contract?.currentTerms?.maturityDate || ""))}
            </h3>
            <p className="mt-1 text-[13px] text-ink-2">
              {t.extensionRequest.maturityBanner.sub}
            </p>
          </div>
          <Link
            href={isWithin60Days() ? `/borrowerDashboard/extension-request?contractId=${contract?.id}` : "#"}
            aria-disabled={!isWithin60Days()}
            className={`shrink-0 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-bold shadow-sm transition-all ${
              isWithin60Days()
                ? "bg-amber text-white hover:opacity-90"
                : "border border-rule-strong bg-surface text-ink-3 opacity-60 cursor-not-allowed pointer-events-none"
            }`}
          >
            {t.dashboardBorrower.actions.extensionRequest}
          </Link>
        </div>

        {contract.status === "PENDING_ACCEPTANCE" && contract.currentTerms?.status === "ACCEPTED" && (
          <p className="mb-6 rounded-xl border border-accent bg-accent-soft p-5 text-sm font-bold text-accent">
            {lang === "es" ? "Aceptaste los términos. El contrato quedará activo cuando los tres documentos estén firmados." : "You accepted the terms. The contract becomes active once all three documents are signed."}
          </p>
        )}
        {contract.status === "PENDING_ACCEPTANCE" && contract.currentTerms?.status !== "ACCEPTED" && (
          <Link href={`/borrowerDashboard/contracts/${contract.id}/commitment`} className="mb-6 block rounded-xl border border-accent bg-accent-soft p-5 text-sm font-bold text-accent">
            {t.commitmentLetter.title} &rarr;
          </Link>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          
          {/* Box Partes Involucradas */}
          <div className="rounded-xl border border-rule bg-surface p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-accent mb-4">{cd.parties}</h2>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between border-b border-rule pb-2">
                <span className="text-ink-3">{cd.labels.lender}</span>
                <span className="font-bold text-ink">{lenderName}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-ink-3">{cd.labels.borrower}</span>
                <span className="font-bold text-ink">{primaryBorrower}</span>
              </div>
            </div>
          </div>
          {/* Box Terminos Financieros */}
          <div className="rounded-xl border border-rule bg-surface p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-accent mb-4">{cd.financials}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <div className="text-ink-3 mb-1">{cd.labels.amount}</div>
                <div className="font-bold text-ink">
                  {formatCurrency(contract.currentTerms?.principalAmount)}
                </div>
              </div>
              <div>
                <div className="text-ink-3 mb-1">{cd.labels.term}</div>
                <div className="font-bold text-ink">
                  {contract.currentTerms?.amortizationTermMonths ? `${contract.currentTerms.amortizationTermMonths} ${cd.months}` : "N/D"}
                </div>
              </div>
              <div>
                <div className="text-ink-3 mb-1">{cd.labels.interest}</div>
                <div className="font-bold text-ink">
                  {contract.currentTerms?.interestRate ? `${Number(contract.currentTerms.interestRate)}%` : "N/D"}
                </div>
              </div>
              <div>
                <div className="text-ink-3 mb-1">{cd.labels.rent}</div>
                <div className="font-bold text-accent">
                  {formatCurrency(contract.currentTerms?.calculatedMonthlyPayment)}
                </div>
              </div>
              <div className="col-span-2 mt-1 border-t border-rule pt-3">
                <div className="text-ink-3 mb-1">{cd.labels.loanType}</div>
                <div className="font-bold text-ink capitalize">
                  {contract.currentTerms?.structure?.replace(/_/g, " ") || cd.noTerms}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Boveda de Documentos */}
        <DocumentVault contractId={contract.id} loanRequestId={contract.loanRequest?.id} letterLocked={!["DRAFT", "PENDING_ACCEPTANCE"].includes(contract.status)} letterHref={["PENDING_ACCEPTANCE", "ACCEPTED"].includes(contract.currentTerms?.status ?? "") ? `/borrowerDashboard/contracts/${contract.id}/commitment` : undefined} />

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-ink-3">{cd.breakdownTitle}</h2>
            <button 
              onClick={() => notify("success", cd.generateReportAlert)}
              className="inline-flex items-center justify-center rounded-lg border border-rule-strong bg-surface px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-accent hover:text-accent shadow-sm"
            >
              {cd.exportReport} &darr;
            </button>
          </div>

          <div className="overflow-x-auto rounded-t-xl border border-rule bg-surface">
            <table className="w-full min-w-[800px] border-collapse text-left text-[14px]">
              <thead className="border-b border-rule bg-surface-2">
                <tr>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.date}</th>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.status}</th>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.totalOwed}</th>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.principal}</th>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.interest}</th>
                  <th className="px-5 py-4 font-bold text-ink-3">{cd.table.balance}</th>
                </tr>
              </thead>
              <tbody className="text-ink-2">
                {currentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-ink-3">
                      {cd.emptyPayments}
                    </td>
                  </tr>
                ) : (
                  currentPayments.map((payment) => (
                    <tr key={payment.id} className="border-b border-rule hover:bg-surface-2 transition-colors">
                      <td className="px-5 py-4">{formatDate(payment.dueDate)}</td>
                      <td className={`px-5 py-4 font-bold uppercase text-[11px] tracking-wider ${getStatusStyle(payment.status)}`}>
                        {cd.paymentStatus[payment.status.toLowerCase() as keyof typeof cd.paymentStatus] || payment.status}
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-ink">{formatCurrency(payment.totalDue)}</td>
                      <td className="px-5 py-4 font-mono">{formatCurrency(payment.principalDue)}</td>
                      <td className="px-5 py-4 font-mono text-amber">{formatCurrency(payment.interestDue)}</td>
                      <td className="px-5 py-4 font-mono font-bold text-ink">{formatCurrency(payment.projectedRemainingBalance)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Paginacion */}
          {payments.length > 0 && (
            <div className="flex items-center justify-between border-x border-b border-rule bg-surface-2 p-4 rounded-b-xl">
              <span className="text-sm text-ink-3">
                {cd.pagination.page} {currentPage} {cd.pagination.of} {totalPages}
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded border border-rule bg-surface px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-surface-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cd.pagination.prev}
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded border border-rule bg-surface px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-surface-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cd.pagination.next}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ContractDetailPage() {
  return <ContractDetailContent />;
}