"use client";

import { useState } from "react";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { TERM_OPTIONS } from "@/app/components/ambos/QuoteHistory";
import { useSite } from "@/app/components/layout/SiteShell";
import { FieldError } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type ValidationError } from "@/app/lib/validation";

interface Props {
  dealId: string;
  quote: { id: string; principalAmount: number | string; interestRate: number | string; amortizationTermMonths: number };
  /** Se conserva por compatibilidad; los textos salen del diccionario (useSite). */
  isEs?: boolean;
  onCancel: () => void;
  onSent: () => void;
}

const field = "w-full rounded-[6px] border border-rule bg-surface px-[10px] py-[7px] text-[13px] text-ink outline-none focus:border-accent";
const label = "flex flex-col gap-1 text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3";

// El Deudor indica las condiciones que estaría dispuesto a aceptar.
export default function NegotiateForm({ dealId, quote, onCancel, onSent }: Props) {
  const { t } = useSite();
  const n = t.forms.negotiate;
  const [amount, setAmount] = useState(String(Number(quote.principalAmount)));
  const [rate, setRate] = useState(String(Number(quote.interestRate)));
  const [term, setTerm] = useState(quote.amortizationTermMonths);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"amount" | "rate", ValidationError>>>({});
  const fieldMsg = (k: "amount" | "rate") => validationMessage(t.validation, fieldErrors[k]);
  const terms = TERM_OPTIONS.includes(quote.amortizationTermMonths) ? TERM_OPTIONS : [...TERM_OPTIONS, quote.amortizationTermMonths].sort((a, b) => a - b);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    // Mismos limites que tenia el input nativo: monto >= 1, tasa 0-100.
    const errs = validate({ amount, rate }, { amount: [rules.required, rules.number, rules.positive], rate: [rules.required, rules.number, rules.range(0, 100)] });
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setSending(true);
    try {
      await api(API_ROUTES.borrowers.negotiateQuote(dealId, quote.id), {
        method: "POST",
        body: JSON.stringify({ principalAmount: Number(amount), interestRate: Number(rate), amortizationTermMonths: term, message: message.trim() || undefined }),
      });
      onSent();
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mb-2 flex flex-col gap-2 rounded-[8px] border border-accent/30 p-3">
      <p className="m-0 text-[12px] text-ink-2">
        {n.intro}
      </p>
      <label className={label}>
        {n.amount}
        <input type="number" step="any" value={amount} onChange={(e) => { setAmount(e.target.value); setFieldErrors((f) => ({ ...f, amount: undefined })); }} aria-invalid={fieldErrors.amount ? true : undefined} className={`${field} ${fieldErrors.amount ? "border-crit" : ""}`} />
        <span className="normal-case tracking-normal"><FieldError message={fieldMsg("amount")} /></span>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>
          {n.rate}
          <input type="number" step="any" value={rate} onChange={(e) => { setRate(e.target.value); setFieldErrors((f) => ({ ...f, rate: undefined })); }} aria-invalid={fieldErrors.rate ? true : undefined} className={`${field} ${fieldErrors.rate ? "border-crit" : ""}`} />
          <span className="normal-case tracking-normal"><FieldError message={fieldMsg("rate")} /></span>
        </label>
        <label className={label}>
          {n.term}
          <select value={term} onChange={(e) => setTerm(Number(e.target.value))} className={field}>
            {terms.map((months) => <option key={months} value={months}>{months}</option>)}
          </select>
        </label>
      </div>
      <label className={label}>
        {n.other}
        <textarea value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} className={`${field} h-[60px] resize-none`} />
      </label>
      {error && <p role="alert" className="m-0 text-[12px] text-crit">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="flex-1 rounded-[6px] border border-rule bg-surface py-[8px] text-[12px] font-[700] text-ink-2">
          {n.cancel}
        </button>
        <button type="submit" disabled={sending} className="flex-1 rounded-[6px] bg-accent py-[8px] text-[12px] font-[700] text-white disabled:opacity-50">
          {sending ? "..." : n.send}
        </button>
      </div>
    </form>
  );
}
