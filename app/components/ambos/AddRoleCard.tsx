"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";
import TwoFactorSetupModal from "@/app/components/dashboards/settings/TwoFactorSetupModal";
import { ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE, roleForPath } from "@/app/lib/roles";
import {
  OPTIONAL_FIELDS,
  ROLE_FIELDS,
  becomeRole,
  buildRoleBody,
  classifyBecomeError,
  roleToAdd,
  validateRoleForm,
  type FieldError,
  type RoleField,
} from "@/app/lib/becomeRole";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { FieldError as FieldErrorText, FormMessage } from "@/app/components/ambos/FormFeedback";

type Step = "form" | "needs2fa" | "submitting" | "success";

// Tarjeta "Agregar otro rol" de Settings, compartida por el panel de lender y el de borrower.
// Detecta el panel activo y ofrece el rol contrario; se oculta para cuentas duales o con
// cualquier otro conjunto de roles. Tras agregar el rol el usuario se queda en este panel.
export default function AddRoleCard() {
  const { t, userRoles, refreshRoles } = useSite();
  const a = t.addRole;
  const panelRole = roleForPath(usePathname());
  const target = roleToAdd(userRoles, panelRole);

  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [values, setValues] = useState<Partial<Record<RoleField, string>>>({});
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<RoleField, FieldError | "einTaken">>>({});
  const [error, setError] = useState<string | null>(null);
  const [twoFaOpen, setTwoFaOpen] = useState(false);
  // El rol que se esta agregando queda fijo mientras el modal este abierto (userRoles cambia al terminar).
  const [modalTarget, setModalTarget] = useState(target);

  if ((!target || added) && !open) return null;
  const role = open ? modalTarget : target;
  if (!role) return null;
  const copy = role === "BORROWER" ? a.toBorrower : a.toLender;

  const openModal = () => {
    setModalTarget(target);
    setValues({});
    setFieldErrors({});
    setError(null);
    setStep("form");
    setOpen(true);
  };

  const finish = async () => {
    // Roles nuevos en SiteShell: aparece el selector de panel y esta tarjeta deja de aplicar.
    await refreshRoles().catch(() => {});
    // El usuario se queda en el panel actual (rol que ya tenia y que el guard verifico).
    if (panelRole && HOME_BY_ROLE[panelRole]) sessionStorage.setItem(ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE[panelRole]);
    setAdded(true);
    setStep("success");
  };

  const submit = async () => {
    const errs = validateRoleForm(role, values);
    setFieldErrors(errs);
    setError(null);
    if (Object.keys(errs).length) return setStep("form");
    setStep("submitting");
    try {
      await becomeRole(role, buildRoleBody(role, values));
      await finish();
    } catch (err) {
      const f = classifyBecomeError(err);
      if (f.kind === "already") return finish();
      if (f.kind === "needs2fa") return setStep("needs2fa");
      if (f.kind === "einTaken") setFieldErrors({ ein: "einTaken" });
      // Nunca el texto crudo del back: codigo -> diccionario (t.apiErrors), con el generico de la tarjeta.
      else setError(apiErrorMessage(t.apiErrors, err, { generic: a.errors.generic }));
      setStep("form");
    }
  };

  const label = "mb-1 block text-[11px] font-bold text-ink-3";
  const input = "w-full rounded-lg border bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus:border-accent";
  const busy = step === "submitting";

  const field = (k: RoleField, extra = "") => {
    const fe = fieldErrors[k];
    return (
      <div key={k} className={extra}>
        <label htmlFor={`add-role-${k}`} className={label}>
          {a.fields[k]}
          {OPTIONAL_FIELDS.includes(k) && <span className="font-normal"> ({a.optional})</span>}
        </label>
        <input
          id={`add-role-${k}`}
          value={values[k] ?? ""}
          onChange={(e) => {
            setValues({ ...values, [k]: e.target.value });
            if (fe) setFieldErrors({ ...fieldErrors, [k]: undefined });
          }}
          disabled={busy}
          maxLength={k === "state" ? 2 : k === "contactPhone" ? 10 : k === "ein" ? 10 : 200}
          placeholder={k === "ein" ? "12-3456789" : k === "state" ? "TX" : undefined}
          inputMode={k === "contactPhone" ? "numeric" : undefined}
          aria-invalid={!!fe}
          aria-describedby={fe ? `add-role-${k}-error` : undefined}
          className={`${input} ${fe ? "border-crit" : "border-rule"} ${k === "state" ? "uppercase" : ""} ${k === "ein" || k === "contactPhone" ? "font-mono" : ""}`}
        />
        <FieldErrorText id={`add-role-${k}-error`} message={fe ? a.errors[fe] : null} />
      </div>
    );
  };

  const fields = ROLE_FIELDS[role] as readonly RoleField[];

  return (
    <>
      {!added && (
        <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
          <div className="flex flex-col gap-3 p-[18px_22px] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-[14px] font-[700] text-ink">{a.title}</div>
              <div className="mt-[2px] text-[12px] text-ink-3">{copy.cardText}</div>
            </div>
            <button
              type="button"
              onClick={openModal}
              className="shrink-0 cursor-pointer rounded-[6px] border border-accent bg-accent px-[14px] py-[6px] font-sans text-[12px] font-[600] text-accent-ink transition-opacity hover:opacity-90"
            >
              {copy.button}
            </button>
          </div>
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="add-role-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-rule bg-surface p-6 shadow-2xl">
            <h2 id="add-role-title" className="mb-1 text-lg font-black text-ink">{copy.modalTitle}</h2>

            {step === "success" ? (
              <>
                <p role="status" className="mb-5 mt-3 rounded-lg bg-success-soft p-3 text-[13px] text-success">{copy.success}</p>
                <button type="button" onClick={() => setOpen(false)} className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-ink hover:opacity-90">
                  {a.close}
                </button>
              </>
            ) : step === "needs2fa" ? (
              <>
                <div role="alert" className="mb-5 mt-3 rounded-lg border border-amber/30 bg-amber-soft p-3 text-[13px] text-ink">
                  <strong className="mb-1 block">{a.twoFactor.title}</strong>
                  {a.twoFactor.text}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-rule px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2">
                    {a.cancel}
                  </button>
                  <button type="button" onClick={() => setTwoFaOpen(true)} className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-ink hover:opacity-90">
                    {a.twoFactor.button}
                  </button>
                </div>
                <TwoFactorSetupModal
                  isOpen={twoFaOpen}
                  onClose={() => setTwoFaOpen(false)}
                  onSuccess={() => {
                    setTwoFaOpen(false);
                    void submit();
                  }}
                />
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit();
                }}
                noValidate
                className="flex flex-col gap-3"
              >
                <p className="mb-2 text-[13px] text-ink-3">{copy.modalDesc}</p>
                <FormMessage type="error">{error}</FormMessage>
                {fields.includes("companyName") && field("companyName")}
                {fields.includes("ein") && (
                  <div className="grid grid-cols-2 gap-3">
                    {field("ein")}
                    {field("contactPhone")}
                  </div>
                )}
                {field("addressLine1")}
                {fields.includes("addressLine2") && field("addressLine2")}
                <div className="grid grid-cols-[1fr_70px_110px] gap-3">
                  {field("city")}
                  {field("state")}
                  {field("postalCode")}
                </div>
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={() => setOpen(false)} disabled={busy} className="flex-1 rounded-lg border border-rule px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2 disabled:opacity-50">
                    {a.cancel}
                  </button>
                  <button type="submit" disabled={busy} className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50">
                    {busy ? a.submitting : a.submit}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
