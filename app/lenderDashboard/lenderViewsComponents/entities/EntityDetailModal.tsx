"use client";

import { useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api, ApiError } from "@/app/lib/apiFetch";
import type { LenderCompany } from "@/app/types/api";
import EntityDocuments from "@/app/components/ambos/EntityDocuments";
import { FieldError, FormMessage } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type Rule, type ValidationError } from "@/app/lib/validation";

const FIELDS = ["companyName", "ein", "contactPhone", "contactEmail", "addressLine1", "addressLine2", "city", "state", "postalCode"] as const;
type Field = (typeof FIELDS)[number];
const OPTIONAL: Field[] = ["contactPhone", "contactEmail", "addressLine2"];
// Mismas reglas que PATCH /lenders/me/companies/:id.
const SCHEMA: Partial<Record<Field, Rule[]>> = {
  companyName: [rules.required],
  ein: [rules.required, rules.ein],
  contactPhone: [rules.phone],
  contactEmail: [rules.email],
  addressLine1: [rules.required],
  city: [rules.required],
  state: [rules.required, rules.state],
  postalCode: [rules.required],
};

export type EntityWithVerification = LenderCompany & { verificationStatus?: string; rejectionReason?: string | null };

const BADGES: Record<string, [es: string, en: string, color: string]> = {
  APPROVED: ["Activa", "Active", "bg-[#e8f5e9] text-[#2e7d32]"],
  PENDING: ["Pendiente", "Pending", "bg-[#fff8e1] text-[#b45309]"],
  REJECTED: ["Rechazada", "Rejected", "bg-[#fef2f2] text-[#dc2626]"],
  SUSPENDED: ["Suspendida", "Suspended", "bg-[#fef2f2] text-[#dc2626]"],
  NONE: ["Sin verificar", "Unverified", "bg-[#f6f9fc] text-[#8898aa]"],
};

// `company.status` (ACTIVE/SUSPENDED) no refleja la verificacion: solo una APPROVED se muestra como activa.
// Si no se pudo consultar la verificacion, no se muestra etiqueta.
export function EntityBadge({ company, isEs }: { company: EntityWithVerification; isEs: boolean }) {
  const badge = BADGES[company.status === "SUSPENDED" ? "SUSPENDED" : company.verificationStatus ?? ""];
  if (!badge) return null;
  const [es, en, color] = badge;
  return <span className={`inline-block rounded-[10px] px-[10px] py-[3px] text-[10px] font-[700] uppercase ${color}`}>{isEs ? es : en}</span>;
}

// Motivo que escribio el admin; solo si la solicitud esta rechazada.
export function RejectionReason({ company, isEs }: { company: EntityWithVerification; isEs: boolean }) {
  if (company.verificationStatus !== "REJECTED" || !company.rejectionReason) return null;
  return (
    <div className="break-words rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-[12px] py-[10px] text-[12px] text-[#991b1b]">
      <span className="font-[700]">{isEs ? "Motivo del rechazo: " : "Reason for rejection: "}</span>
      {company.rejectionReason}
    </div>
  );
}

// Detalle + edicion de una entidad del lender (PATCH solo con lo que cambio).
// El back no acepta null: un opcional vacio no se envia (no se puede borrar). `status` lo cambia solo el admin.
export default function EntityDetailModal({
  company,
  onClose,
  onSaved,
}: {
  company: EntityWithVerification;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const m = t.forms.entity;

  const [values, setValues] = useState<Record<Field, string>>(
    () => Object.fromEntries(FIELDS.map((k) => [k, company[k] ?? ""])) as Record<Field, string>
  );
  const [isOpenToDeals, setIsOpenToDeals] = useState(company.isOpenToDeals ?? true);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, ValidationError>>>({});
  const [einError, setEinError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [k]: e.target.value });
    if (k === "ein") setEinError(null);
    setFieldErrors((f) => ({ ...f, [k]: undefined }));
  };

  // Error del campo: primero la validacion local, luego EIN_TAKEN del back.
  const fieldMsg = (k: Field) => validationMessage(t.validation, fieldErrors[k]) ?? (k === "ein" ? einError : null);
  const invalid = (k: Field) => (fieldMsg(k) ? true : undefined);
  const describedBy = (k: Field) => (fieldMsg(k) ? `entity-edit-${k}-error` : undefined);
  const errBorder = (k: Field) => (fieldMsg(k) ? "!border-crit" : "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values, SCHEMA);
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    const body: Record<string, string | boolean> = {};
    for (const k of FIELDS) {
      const val = values[k].trim();
      if (!val && OPTIONAL.includes(k)) continue;
      if (val !== (company[k] ?? "")) body[k] = k === "state" ? val.toUpperCase() : val;
    }
    if (isOpenToDeals !== (company.isOpenToDeals ?? true)) body.isOpenToDeals = isOpenToDeals;
    if (Object.keys(body).length === 0) return onClose();

    setSaving(true);
    setError(null);
    setEinError(null);
    try {
      await api(API_ROUTES.lenders.meCompanyById(company.id), { method: "PATCH", body: JSON.stringify(body) });
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.code === "EIN_TAKEN") {
        setEinError(t.apiErrors.EIN_TAKEN);
      } else {
        setError(apiErrorMessage(t.apiErrors, err));
      }
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full rounded-[6px] border border-[#e6ebf1] bg-white px-[12px] py-[9px] font-sans text-[13px] text-[#0a2540] outline-none transition-colors focus:border-[#635bff]";
  const label = "mb-[5px] block text-[11px] font-[700] uppercase tracking-[0.4px] text-[#8898aa]";

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0a2540]/70 p-4 backdrop-blur-sm">
      <form onSubmit={submit} noValidate className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[14px] border border-[#e6ebf1] bg-white p-[24px] shadow-2xl">
        <div className="mb-[16px] flex items-start justify-between">
          <h2 className="text-[18px] font-[800] text-[#0a2540]">{m.detailTitle}</h2>
          <EntityBadge company={company} isEs={isEs} />
        </div>

        <div className="mb-[14px] empty:hidden">
          <RejectionReason company={company} isEs={isEs} />
        </div>

        <FormMessage type="error" className="mb-[14px]">{error}</FormMessage>

        <div className="flex flex-col gap-[14px]">
          <div>
            <label className={label}>{m.companyName}</label>
            <input maxLength={200} value={values.companyName} onChange={set("companyName")} aria-invalid={invalid("companyName")} aria-describedby={describedBy("companyName")} className={`${input} ${errBorder("companyName")}`} />
            <FieldError id="entity-edit-companyName-error" message={fieldMsg("companyName")} />
          </div>
          <div className="grid grid-cols-2 gap-[14px]">
            <div>
              <label className={label}>EIN / Tax ID</label>
              <input placeholder="12-3456789" value={values.ein} onChange={set("ein")} aria-invalid={invalid("ein")} aria-describedby={describedBy("ein")} className={`${input} font-mono ${errBorder("ein")}`} />
              <FieldError id="entity-edit-ein-error" message={fieldMsg("ein")} />
            </div>
            <div>
              <label className={label}>{m.contactPhone}</label>
              <input type="tel" inputMode="numeric" maxLength={10} value={values.contactPhone} onChange={set("contactPhone")} aria-invalid={invalid("contactPhone")} aria-describedby={describedBy("contactPhone")} className={`${input} font-mono ${errBorder("contactPhone")}`} />
              <FieldError id="entity-edit-contactPhone-error" message={fieldMsg("contactPhone")} />
            </div>
            <div className="col-span-2">
              <label className={label}>{isEs ? "Correo de contacto" : "Contact Email"}</label>
              <input type="email" maxLength={254} value={values.contactEmail} onChange={set("contactEmail")} aria-invalid={invalid("contactEmail")} aria-describedby={describedBy("contactEmail")} className={`${input} ${errBorder("contactEmail")}`} />
              <FieldError id="entity-edit-contactEmail-error" message={fieldMsg("contactEmail")} />
            </div>
          </div>
          <div>
            <label className={label}>{m.addressLine1}</label>
            <input maxLength={200} value={values.addressLine1} onChange={set("addressLine1")} aria-invalid={invalid("addressLine1")} aria-describedby={describedBy("addressLine1")} className={`${input} ${errBorder("addressLine1")}`} />
            <FieldError id="entity-edit-addressLine1-error" message={fieldMsg("addressLine1")} />
          </div>
          <div>
            <label className={label}>{m.addressLine2}</label>
            <input maxLength={200} value={values.addressLine2} onChange={set("addressLine2")} className={input} />
          </div>
          <div className="grid grid-cols-[1fr_70px_100px] gap-[14px]">
            <div>
              <label className={label}>{m.city}</label>
              <input maxLength={120} value={values.city} onChange={set("city")} aria-invalid={invalid("city")} aria-describedby={describedBy("city")} className={`${input} ${errBorder("city")}`} />
              <FieldError id="entity-edit-city-error" message={fieldMsg("city")} />
            </div>
            <div>
              <label className={label}>{m.state}</label>
              <input maxLength={2} placeholder="TX" value={values.state} onChange={set("state")} aria-invalid={invalid("state")} aria-describedby={describedBy("state")} className={`${input} uppercase ${errBorder("state")}`} />
              <FieldError id="entity-edit-state-error" message={fieldMsg("state")} />
            </div>
            <div>
              <label className={label}>{m.postalCode}</label>
              <input maxLength={20} value={values.postalCode} onChange={set("postalCode")} aria-invalid={invalid("postalCode")} aria-describedby={describedBy("postalCode")} className={`${input} ${errBorder("postalCode")}`} />
              <FieldError id="entity-edit-postalCode-error" message={fieldMsg("postalCode")} />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-[8px] text-[13px] text-[#0a2540]">
            <input type="checkbox" checked={isOpenToDeals} onChange={(e) => setIsOpenToDeals(e.target.checked)} />
            {m.openToDeals}
          </label>
          <p className="text-[10px] text-[#8898aa]">
            {m.emptyOptionalHint}
          </p>
          <EntityDocuments companyId={company.id} />
        </div>

        <div className="mt-[18px] flex gap-[10px] border-t border-[#f0f4f8] pt-[16px]">
          <button type="button" onClick={onClose} className="flex-1 cursor-pointer rounded-[6px] border border-[#e6ebf1] bg-white px-[16px] py-[10px] text-[13px] font-[600] text-[#425466] hover:bg-[#f6f9fc]">
            {m.cancel}
          </button>
          <button type="submit" disabled={saving} className="flex-1 cursor-pointer rounded-[6px] border-none bg-[#635bff] px-[16px] py-[10px] text-[13px] font-[700] text-white hover:opacity-90 disabled:opacity-50">
            {saving ? "..." : m.saveShort}
          </button>
        </div>
      </form>
    </div>
  );
}
