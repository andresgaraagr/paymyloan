"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";
import { TERM_OPTIONS } from "@/app/components/ambos/QuoteHistory";
import { FieldError, FormMessage } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type ValidationError } from "@/app/lib/validation";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface SubmitOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealId: string;
  requestedAmount: number;
  /** En una contraoferta: empresa fija y términos precargados. */
  initial?: { structure?: string; lenderCompanyId: string; principalAmount: number | string; interestRate: number | string; amortizationTermMonths: number };
  /** Si no se pasa, tras enviar va a "Ofertas enviadas". */
  onSent?: () => void;
}

export default function SubmitOfferModal({ isOpen, onClose, dealId, requestedAmount, initial, onSent }: SubmitOfferModalProps) {
  const router = useRouter();
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const m = t.marketplace.dealDetails;
  const o = t.forms.offer;

  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(false);

  const [loanRaw, setLoanRaw] = useState("");
  const [rateStr, setRateStr] = useState("");
  const [termMonths, setTermMonths] = useState(12);
  const [structure, setStructure] = useState<"INTEREST_ONLY" | "AMORTIZED">("INTEREST_ONLY");
  const [offerMessage, setOfferMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"company" | "amount" | "rate", ValidationError>>>({});
  const [error, setError] = useState<string | null>(null);
  const fieldMsg = (k: "company" | "amount" | "rate") => validationMessage(t.validation, fieldErrors[k]);
  const errBorder = (k: "company" | "amount" | "rate") => (fieldErrors[k] ? "border-crit" : "border-rule");

  useEffect(() => {
    if (isOpen) {
      const amount = Math.round(Number(initial?.principalAmount ?? requestedAmount));
      setLoanRaw(amount ? amount.toString() : "");
      setRateStr(initial ? String(Number(initial.interestRate)) : "");
      setTermMonths(initial?.amortizationTermMonths ?? 12);
      setStructure(initial?.structure === "AMORTIZED" ? "AMORTIZED" : "INTEREST_ONLY");
      setOfferMessage("");
      setFieldErrors({});
      setError(null);
      if (initial) setSelectedCompanyId(initial.lenderCompanyId);
      fetchCompanies();
    }
  }, [isOpen, requestedAmount]);

  const fetchCompanies = async () => {
    setIsLoadingCompanies(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const res = await fetch(`${BASE_URL}/api/lenders/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success && json.data?.lenderCompanies) {
        // Filtrar solo empresas activas
        // v1.4: la oferta sale antes de la verificación. No se filtran las entidades que aún no están ACTIVE.
        const listed = json.data.lenderCompanies as { id: string; status?: string }[];
        setCompanies(listed);
        if (!initial && listed.length === 1) {
          setSelectedCompanyId(listed[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingCompanies(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs = validate(
      { company: selectedCompanyId, amount: loanRaw.replace(/[^0-9]/g, ""), rate: rateStr },
      { company: [rules.select], amount: [rules.required, rules.positive], rate: [rules.required, rules.number, rules.positive] },
    );
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const loanAmount = parseInt(loanRaw.replace(/[^0-9]/g, "")) || 0;
      const rate = parseFloat(rateStr) || 0;

      const body = {
        lenderCompanyId: selectedCompanyId,
        structure,
        principalAmount: loanAmount,
        interestRate: rate,
        amortizationTermMonths: termMonths,
        message: offerMessage
      };

      const res = await fetch(`${BASE_URL}/api/marketplace/loan-requests/${dealId}/quotes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      await throwIfNotOk(res);
      onClose();
      if (onSent) onSent();
      else router.push("/lenderDashboard/offers-sent");
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err, { generic: o.errorSubmit }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const loanAmountParsed = parseInt(loanRaw.replace(/[^0-9]/g, "")) || 0;
  const rateParsed = parseFloat(rateStr) || 0;
  const mr = rateParsed / 100 / 12;
  const monthlyPmt = Math.round(
    structure === "AMORTIZED" && mr > 0
      ? (loanAmountParsed * mr) / (1 - Math.pow(1 + mr, -termMonths))
      : structure === "AMORTIZED" ? loanAmountParsed / termMonths : loanAmountParsed * mr,
  );
  const formatCurrency = (val: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(val);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[500px] rounded-2xl bg-surface p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink">{initial ? o.counterTitle : m.submitOffer}</h3>
          <button onClick={onClose} className="text-ink-3 hover:text-ink transition-colors cursor-pointer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormMessage type="error">{error}</FormMessage>
          {isLoadingCompanies ? (
            <div className="text-sm text-ink-3">{o.loadingEntities}</div>
          ) : companies.length === 0 ? (
            <div className="rounded-md bg-amber-soft p-3 text-sm text-amber">
              {o.noEntities}
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">
                {o.entity}
              </label>
              <select
                value={selectedCompanyId}
                onChange={(e) => { setSelectedCompanyId(e.target.value); setFieldErrors((f) => ({ ...f, company: undefined })); }}
                disabled={!!initial}
                aria-invalid={fieldErrors.company ? true : undefined}
                className={`w-full rounded-md border ${errBorder("company")} px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent bg-surface cursor-pointer disabled:cursor-default disabled:opacity-70`}
              >
                <option value="" disabled>{o.selectEntity}</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.companyName}</option>
                ))}
              </select>
              <FieldError message={fieldMsg("company")} />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">{m.formLoanAmount}</label>
            <input
              type="text"
              value={loanRaw}
              onChange={(e) => {
                const numStr = e.target.value.replace(/[^0-9]/g, "");
                setLoanRaw(numStr ? parseInt(numStr).toLocaleString() : "");
                setFieldErrors((f) => ({ ...f, amount: undefined }));
              }}
              aria-invalid={fieldErrors.amount ? true : undefined}
              className={`w-full rounded-md border ${errBorder("amount")} px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent`}
            />
            <FieldError message={fieldMsg("amount")} />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">{isEs ? "Estructura" : "Structure"}</label>
            <select value={structure} onChange={(e) => setStructure(e.target.value as "INTEREST_ONLY" | "AMORTIZED")} className="w-full rounded-md border border-rule px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent bg-surface cursor-pointer">
              <option value="INTEREST_ONLY">{isEs ? "Solo interés (capital al final)" : "Interest only (principal at end)"}</option>
              <option value="AMORTIZED">{isEs ? "Amortizado (capital + interés)" : "Amortized (principal + interest)"}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">{m.formRate}</label>
              <input type="number" step="0.1" value={rateStr} onChange={(e) => { setRateStr(e.target.value); setFieldErrors((f) => ({ ...f, rate: undefined })); }} placeholder={o.ratePh} aria-invalid={fieldErrors.rate ? true : undefined} className={`w-full rounded-md border ${errBorder("rate")} px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent`} />
              <FieldError message={fieldMsg("rate")} />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">{m.formTerm}</label>
              <select value={termMonths} onChange={(e) => setTermMonths(Number(e.target.value))} className="w-full rounded-md border border-rule px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent bg-surface cursor-pointer">
                {TERM_OPTIONS.map((months) => <option key={months} value={months}>{months} mo</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.5px] text-ink-2">{m.formMsg || o.messageLabel}</label>
            <textarea
              value={offerMessage}
              onChange={(e) => setOfferMessage(e.target.value)}
              placeholder={m.formMsgPh || o.messagePh}
              className="w-full h-[60px] resize-none rounded-md border border-rule px-3 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent"
            />
          </div>

          <div className="rounded-lg border border-rule bg-surface-2 p-3 text-xs text-ink-2">
            <div className="flex justify-between font-semibold">
              <span>{structure === "AMORTIZED" ? (isEs ? "Pago mensual" : "Monthly payment") : m.calcMoInt}</span>
              <span>{formatCurrency(monthlyPmt)}</span>
            </div>
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-md border border-rule bg-surface px-4 py-2 text-sm font-semibold text-ink-2 hover:bg-surface-2 transition-colors cursor-pointer">
              {o.cancel}
            </button>
            <button type="submit" disabled={isSubmitting || companies.length === 0} className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer">
              {isSubmitting ? o.submitting : initial ? o.counterTitle : m.btnSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}