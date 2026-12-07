"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { useSite } from "@/app/components/layout/SiteShell";
import { FieldError } from "@/app/components/ambos/FormFeedback";
import { rules, validate, validationMessage, hasErrors, type ValidationError } from "@/app/lib/validation";

interface Props {
  contractId: string;
  editable: boolean;
  loanStartDate: string | null;
  suggestedStartDate: string | null;
  firstPaymentDate: string | null;
  lang: string;
  onSaved: () => void;
}

const toInput = (value: string | null) => value?.slice(0, 10) ?? "";

// Fechas que define el lender antes de enviar a firma. Monto, tasa y plazo vienen de la oferta.
export default function ContractDates({ contractId, editable, loanStartDate, suggestedStartDate, firstPaymentDate, lang, onSaved }: Props) {
  const es = lang === "es";
  const { t } = useSite();
  const [start, setStart] = useState(toInput(loanStartDate ?? suggestedStartDate));
  const [first, setFirst] = useState(toInput(firstPaymentDate));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"start" | "first", ValidationError>>>({});
  const dirty = start !== toInput(loanStartDate) || first !== toInput(firstPaymentDate);
  const input = "w-full rounded-lg border border-rule bg-surface-2 px-3 py-2 text-sm text-ink outline-none focus:border-accent disabled:opacity-60";

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // Antes: required + min/max nativos (el min/max se conserva para el selector de fecha).
    const errs = validate({ start, first }, { start: [rules.required], first: [rules.required, rules.minDate(start)] });
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setSaving(true);
    setError("");
    try {
      await api(API_ROUTES.contracts.byId(contractId), {
        method: "PATCH",
        body: JSON.stringify({
          loanStartDate: start,
          // El día de pago mensual es el día del primer pago.
          terms: { firstPaymentDate: first, paymentDueDay: Number(first.slice(8, 10)) },
        }),
      });
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="mb-6 rounded-xl border border-rule bg-surface p-6">
      <h2 className="text-sm font-bold uppercase tracking-widest text-accent mb-4">{es ? "Fechas del contrato" : "Contract dates"}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-sm text-ink-3">
          {es ? "Inicio (desembolso del dinero)" : "Start (funds disbursement)"}
          <input type="date" disabled={!editable} value={start} max={first || undefined} onChange={(e) => { setStart(e.target.value); setFieldErrors({}); }} aria-invalid={fieldErrors.start ? true : undefined} className={`mt-1 ${input} ${fieldErrors.start ? "border-crit" : ""}`} />
          <FieldError message={validationMessage(t.validation, fieldErrors.start)} />
        </label>
        <label className="text-sm text-ink-3">
          {es ? "Primer pago" : "First payment"}
          <input type="date" disabled={!editable} value={first} min={start || undefined} onChange={(e) => { setFirst(e.target.value); setFieldErrors({}); }} aria-invalid={fieldErrors.first ? true : undefined} className={`mt-1 ${input} ${fieldErrors.first ? "border-crit" : ""}`} />
          <FieldError message={validationMessage(t.validation, fieldErrors.first)} />
        </label>
      </div>
      <p className="mt-3 text-xs text-ink-3">
        {first && (es ? `Los pagos se realizan el día ${Number(first.slice(8, 10))} de cada mes. ` : `Payments are due on day ${Number(first.slice(8, 10))} of each month. `)}
        {es ? "Monto, tasa y plazo quedan como se pactaron en la oferta." : "Amount, rate and term stay as agreed in the offer."}
      </p>
      {error && <p role="alert" className="mt-3 text-sm text-crit">{error}</p>}
      {editable ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-ink disabled:opacity-50">
            {saving ? (es ? "Guardando..." : "Saving...") : es ? "Guardar fechas" : "Save dates"}
          </button>
          {loanStartDate && !dirty && (
            <Link href={`/lenderDashboard/contracts/${contractId}/issue-commitment`} className="rounded-lg border border-accent px-4 py-2 text-sm font-bold text-accent">
              {es ? "Continuar: enviar a firma" : "Continue: send to sign"} &rarr;
            </Link>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-amber">{es ? "Las fechas ya no se pueden editar en el estado actual." : "Dates can no longer be edited in the current status."}</p>
      )}
    </form>
  );
}
