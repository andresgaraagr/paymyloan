"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorMessage, apiErrorFromBody } from "@/app/lib/apiErrors";
import { FieldError } from "@/app/components/ambos/FormFeedback";
import { rules, validate, validationMessage, hasErrors, type ValidationError } from "@/app/lib/validation";

type FeeField = "originationPoints" | "processingFee" | "underwritingFee" | "docPrepFee" | "customFeeAmount";

// URL base de la API
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function IssueCommitmentPage() {
  return <IssueCommitmentContent />;
}

function IssueCommitmentContent() {
  const params = useParams();
  const contractId = params?.id as string;
  const router = useRouter();
  const { t } = useSite();
  const cd = t.contractDetail;
  const ic = t.issueCommitment;

  const [originationPoints, setOriginationPoints] = useState("");
  const [processingFee, setProcessingFee] = useState("");
  const [underwritingFee, setUnderwritingFee] = useState("");
  const [docPrepFee, setDocPrepFee] = useState("");
  const [customFeeName, setCustomFeeName] = useState("");
  const [customFeeAmount, setCustomFeeAmount] = useState("");
  const [latePenalty, setLatePenalty] = useState("");
  const [prePayPenalty, setPrePayPenalty] = useState("");

  const [termsId, setTermsId] = useState<string | null>(null);
  const [contractNumber, setContractNumber] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const LABEL = "mb-2 block text-[11px] font-bold uppercase tracking-widest text-ink-3";
  const INPUT = "w-full rounded-lg border border-rule bg-surface-2 px-4 py-3 text-[15px] text-ink placeholder:text-ink-3 outline-none transition-colors focus:border-accent";

  // Obtener el termsId (ContractTerms vigente)
  useEffect(() => {
    async function fetchContract() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const res = await fetch(`${API_URL}/api/contracts/${contractId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success && json.data) {
          setContractNumber(json.data.contractNumber || null);
        }
        if (json.success && json.data?.currentTerms?.id) {
          setTermsId(json.data.currentTerms.id);
        } else {
          throw apiErrorFromBody(json, res.status, t.forms.issueCommitment.noDraftTerms);
        }
      } catch (err) {
        setError(apiErrorMessage(t.apiErrors, err));
      } finally {
        setIsLoading(false);
      }
    }
    if (contractId) fetchContract();
  }, [contractId, t.apiErrors, t.forms.issueCommitment.noDraftTerms]);

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FeeField, ValidationError>>>({});
  const fieldMsg = (k: FeeField) => validationMessage(t.validation, fieldErrors[k]);
  const invalid = (k: FeeField) => (fieldErrors[k] ? true : undefined);
  const errBorder = (k: FeeField) => (fieldErrors[k] ? "border-crit" : "");

  const handleIssueLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    // Antes: required + min="0" nativos.
    const num = [rules.number, rules.nonNegative];
    const errs = validate(
      { originationPoints, processingFee, underwritingFee, docPrepFee, customFeeAmount },
      { originationPoints: [rules.required, ...num], processingFee: num, underwritingFee: num, docPrepFee: num, customFeeAmount: num },
    );
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    if (!termsId) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem("accessToken") || "";
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      };

      const addFee = async (code: string, amountType: string, amountValue: number, label?: string) => {
        if (!amountValue) return;
        const res = await fetch(`${API_URL}/api/contracts/${contractId}/terms/${termsId}/fees`, {
          method: "POST",
          headers,
          body: JSON.stringify({ category: "LENDER", code, amountType, amountValue, label })
        });
        const json = await res.json();
        if (!json.success && json.error?.code !== "RESERVED_FEE_CODE") {
          throw apiErrorFromBody(json, res.status);
        }
      };

      // 1. Agregar las tarifas individualmente a la version en DRAFT
      if (Number(originationPoints) > 0) await addFee("ORIGINATION_POINTS", "PERCENTAGE", Number(originationPoints));
      if (Number(processingFee) > 0) await addFee("PROCESSING", "FLAT", Number(processingFee));
      if (Number(underwritingFee) > 0) await addFee("UNDERWRITING", "FLAT", Number(underwritingFee));
      if (Number(docPrepFee) > 0) await addFee("DOC_PREP", "FLAT", Number(docPrepFee));
      if (Number(customFeeAmount) > 0) await addFee("CUSTOM", "FLAT", Number(customFeeAmount), customFeeName || "Tarifa Personalizada");

      // 2. Enviar los terminos a firma (DRAFT -> PENDING_ACCEPTANCE)
      const submitRes = await fetch(`${API_URL}/api/contracts/${contractId}/terms/${termsId}/submit`, {
        method: "POST",
        headers
      });
      const submitJson = await submitRes.json();
      if (!submitJson.success) {
        throw apiErrorFromBody(submitJson, submitRes.status);
      }

      // Redirigir al detalle del contrato (el prestatario es quien debe firmarlo ahora)
      router.push(`/lenderDashboard/contracts/${contractId}`);
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-bg p-6 lg:p-14 text-center text-ink-3">Cargando contrato...</div>;
  }

  return (
    <div className="min-h-screen bg-bg p-6 lg:p-14">
      <div className="mx-auto max-w-[600px]">
        <Link
          href={`/lenderDashboard/contracts/${contractId || ''}`}
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-3 transition-colors hover:text-accent"
        >
          <span>&larr;</span> {cd.back}
        </Link>
        <div className="rounded-2xl border border-rule bg-surface p-8 shadow-xl sm:p-10">
          <header className="mb-8 border-b border-rule pb-6">
            <h1 className="text-[28px] font-black tracking-tight text-ink">{ic.title}</h1>
            <p className="text-ink-2 mt-2">{ic.subtitle} {contractNumber || "—"}</p>
          </header>

          {error && (
            <div className="mb-6 rounded-lg border border-red-900/50 bg-red-900/20 px-4 py-3 text-sm text-red-500 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleIssueLetter} noValidate className="flex flex-col gap-6">
            <h3 className="text-sm font-bold text-ink">{ic.closingFeesTitle}</h3>
            
            <div>
              <label className={LABEL}>{ic.originationPoints}</label>
              <input aria-invalid={invalid("originationPoints")} type="number" step="0.1" value={originationPoints} onChange={(e) => setOriginationPoints(e.target.value)} placeholder={ic.phPoints} className={`${INPUT} ${errBorder("originationPoints")}`} />
              <FieldError message={fieldMsg("originationPoints")} />
            </div>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className={LABEL}>{ic.processingFee}</label>
                <input aria-invalid={invalid("processingFee")} type="number" value={processingFee} onChange={(e) => setProcessingFee(e.target.value)} placeholder={ic.phFee} className={`${INPUT} ${errBorder("processingFee")}`} />
                <FieldError message={fieldMsg("processingFee")} />
              </div>
              <div>
                <label className={LABEL}>{ic.underwritingFee}</label>
                <input aria-invalid={invalid("underwritingFee")} type="number" value={underwritingFee} onChange={(e) => setUnderwritingFee(e.target.value)} placeholder={ic.phFee} className={`${INPUT} ${errBorder("underwritingFee")}`} />
                <FieldError message={fieldMsg("underwritingFee")} />
              </div>
              <div>
                <label className={LABEL}>{ic.docPrepFee}</label>
                <input aria-invalid={invalid("docPrepFee")} type="number" value={docPrepFee} onChange={(e) => setDocPrepFee(e.target.value)} placeholder="0" className={`${INPUT} ${errBorder("docPrepFee")}`} />
                <FieldError message={fieldMsg("docPrepFee")} />
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-t border-rule pt-6">
              <div>
                <label className={LABEL}>{ic.customFeeName}</label>
                <input type="text" value={customFeeName} onChange={(e) => setCustomFeeName(e.target.value)} placeholder={ic.customFeeNamePh} className={INPUT} />
              </div>
              <div>
                <label className={LABEL}>{ic.customFeeAmount}</label>
                <input aria-invalid={invalid("customFeeAmount")} type="number" value={customFeeAmount} onChange={(e) => setCustomFeeAmount(e.target.value)} placeholder="0" className={`${INPUT} ${errBorder("customFeeAmount")}`} />
                <FieldError message={fieldMsg("customFeeAmount")} />
              </div>
            </div>

            <h3 className="text-sm font-bold text-ink border-t border-rule pt-6 mt-2">{ic.penaltiesTitle}</h3>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className={LABEL}>{ic.latePenalty}</label>
                <input type="text" value={latePenalty} onChange={(e) => setLatePenalty(e.target.value)} placeholder={ic.latePenaltyPh} className={INPUT} />
              </div>
              <div>
                <label className={LABEL}>{ic.prePayPenalty}</label>
                <input type="text" value={prePayPenalty} onChange={(e) => setPrePayPenalty(e.target.value)} placeholder={ic.prePayPenaltyPh} className={INPUT} />
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-surface-2 p-4 border border-rule-strong">
              <p className="text-xs text-ink-3">
                <strong className="text-ink-2">{ic.systemNoteTitle}</strong> {ic.systemNote}
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !termsId}
              className="mt-4 w-full rounded-lg bg-accent px-5 py-3.5 text-[15px] font-bold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? ic.submitting : ic.submit}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}