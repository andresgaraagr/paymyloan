"use client";

import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch, cerrarSesion } from "@/app/lib/apiFetch";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorMessage, apiErrorFromBody } from "@/app/lib/apiErrors";
import { usePrompt } from "@/app/components/ambos/ConfirmDialog";
import { FormMessage } from "@/app/components/ambos/FormFeedback";

// URL base de la API

// Interfaces basadas en la respuesta de Prisma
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
  currentTermsId: string | null;
  loanStartDate: string | null;
  currentTerms: {
    id: string;
    principalAmount: number | string;
    firstPaymentDate: string;
    paymentDueDay: number;
    calculatedMonthlyPayment: number | string | null;
    feeItems: FeeItem[];
    status: string;
  } | null;
}

function CommitmentLetterContent() {
  const params = useParams();
  const contractId = params?.id as string;
  const router = useRouter();
  const { t, lang } = useSite();
  const cl = t.commitmentLetter;
  const cd = t.contractDetail;

  const [contract, setContract] = useState<ContractData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [prompt, promptDialog] = usePrompt();

  useEffect(() => {
    async function fetchContract() {
      if (!contractId) return;
      try {
        const response = await apiFetch(API_ROUTES.contracts.byId(contractId));

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            cerrarSesion();
            return;
          }
          throw apiErrorFromBody(null, response.status, cl.errorFetch);
        }

        const json = await response.json();
        if (json.success) {
          setContract(json.data);
        } else {
          throw apiErrorFromBody(json, response.status, cl.errorFetch);
        }
      } catch (err) {
        setError(apiErrorMessage(t.apiErrors, err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchContract();
  }, [contractId, cl.errorAuth, cl.errorFetch, t.apiErrors]);

  const handleConfirmSign = async () => {
    if (!contract?.currentTerms?.id) return;
    
    setIsSubmitting(true);
    setError(null);
    try {
      const termsId = contract.currentTerms.id;
      
      const response = await apiFetch(API_ROUTES.contracts.acceptTerms(contractId, termsId), {
        method: "POST",
      });

      const json = await response.json();
      if (!response.ok) throw apiErrorFromBody(json, response.status, cl.errorAccept);
      router.push(`/borrowerDashboard`);
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!contract?.currentTerms?.id) return;
    
    // Comentario opcional en el modal del sitio (antes window.prompt).
    const comment = await prompt({
      title: t.forms.commitment.rejectTitle,
      label: t.forms.commitment.rejectLabel,
      placeholder: cl.rejectCommentPh,
      confirmLabel: t.forms.commitment.rejectConfirm,
      multiline: true,
      danger: true,
    });
    if (comment === null) return; // El usuario canceló

    setIsRejecting(true);
    setError(null);
    try {
      const termsId = contract.currentTerms.id;
      
      const response = await apiFetch(API_ROUTES.contracts.rejectTerms(contractId, termsId), {
        method: "POST",
        body: JSON.stringify({ comment })
      });

      const json = await response.json();
      if (!response.ok) throw apiErrorFromBody(json, response.status, cl.errorReject);
      router.push(`/borrowerDashboard`);
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
      setIsRejecting(false);
    }
  };

  const formatCurrency = (amount: number | string) => {
    return Number(amount).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    });
  };

  const formatDate = (value?: string | null) =>
    value ? new Date(value).toLocaleDateString(lang === "es" ? "es-MX" : "en-US", { dateStyle: "medium", timeZone: "UTC" }) : "N/D";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg p-6 lg:p-14 flex items-center justify-center">
        <p className="text-ink-3">{cl.loading}</p>
      </div>
    );
  }

  const feeItems = contract?.currentTerms?.feeItems || [];
  const totalFees = feeItems.reduce((sum, item) => sum + Number(item.computedAmount), 0);

  return (
    <div className="min-h-screen bg-bg p-6 lg:p-14">
      <div className="mx-auto max-w-[800px]">
        <Link
          href={`/borrowerDashboard/contracts/${contractId || ''}`}
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-3 transition-colors hover:text-accent"
        >
          <span>&larr;</span> {cd.back}
        </Link>
        <div className="rounded-2xl border border-rule bg-surface p-8 shadow-xl sm:p-12">
          <header className="mb-10 border-b border-rule pb-8 text-center">
            <h1 className="text-[28px] font-black tracking-tight text-ink">{cl.title}</h1>
            <p className="text-ink-2 mt-2">REF: {contract?.contractNumber || contractId}</p>
          </header>

          <FormMessage type="error" className="mb-6 text-center">{error}</FormMessage>

          {contract?.currentTerms && (
            <dl className="mb-8 grid grid-cols-1 gap-4 rounded-xl border border-rule p-5 text-sm sm:grid-cols-2">
              <div><dt className="text-ink-3">{cd.labels.rent}</dt><dd className="font-bold text-accent">{contract.currentTerms.calculatedMonthlyPayment ? formatCurrency(contract.currentTerms.calculatedMonthlyPayment) : "N/D"}</dd></div>
              <div><dt className="text-ink-3">{lang === "es" ? "Inicio (desembolso)" : "Start (disbursement)"}</dt><dd className="font-bold text-ink">{formatDate(contract.loanStartDate)}</dd></div>
              <div><dt className="text-ink-3">{lang === "es" ? "Primer pago" : "First payment"}</dt><dd className="font-bold text-ink">{formatDate(contract.currentTerms.firstPaymentDate)}</dd></div>
              <div><dt className="text-ink-3">{lang === "es" ? "Día de pago" : "Payment day"}</dt><dd className="font-bold text-ink">{contract.currentTerms.paymentDueDay}</dd></div>
            </dl>
          )}

          <section className="mb-10">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-accent">
              {cl.fees.title}
            </h2>
            <div className="overflow-hidden rounded-xl border border-rule">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-rule">
                  {feeItems.length === 0 ? (
                    <tr className="bg-bg">
                      <td colSpan={2} className="px-5 py-4 text-center text-ink-3">Sin tarifas registradas</td>
                    </tr>
                  ) : (
                    feeItems.map((fee) => (
                      <tr key={fee.id} className="bg-bg">
                        <td className="px-5 py-4 font-medium text-ink-2">
                          {fee.label || cl.customFeeFallback}
                          {fee.code === "MARKETPLACE_CONNECTION" && (
                            <div className="text-xs text-ink-3 mt-1">{cl.paidTo}</div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-ink">
                          {formatCurrency(fee.computedAmount)}
                        </td>
                      </tr>
                    ))
                  )}
                  <tr className="bg-ink text-bg">
                    <td className="px-5 py-4 font-bold">{cl.fees.totalDue}</td>
                    <td className="px-5 py-4 text-right font-mono font-bold">
                      {formatCurrency(totalFees)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <p className="mb-8 text-xs leading-relaxed text-ink-3 text-center">
            {cl.disclaimer}
          </p>

          {/* Solo se decide mientras la versión está pendiente. */}
          {contract?.currentTerms?.status === "PENDING_ACCEPTANCE" && (
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <button 
              onClick={handleReject}
              disabled={isRejecting || isSubmitting}
              className="rounded-lg border border-rule-strong bg-surface px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-crit hover:text-crit disabled:opacity-50"
            >
              {isRejecting ? cl.rejecting : cl.actions.decline}
            </button>
            <button 
              onClick={handleConfirmSign}
              disabled={isRejecting || isSubmitting || !contract?.currentTerms}
              className="rounded-lg bg-accent px-8 py-3 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90 shadow-md disabled:opacity-50"
            >
              {isSubmitting ? cl.accepting : cl.actions.accept}
            </button>
          </div>
          )}
        </div>
      </div>
      {promptDialog}
    </div>
  );
}

export default function CommitmentLetterPage() {
  return <CommitmentLetterContent />;
}