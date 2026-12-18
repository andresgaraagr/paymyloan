"use client";

// Primitivas de formulario del analyzer: etiqueta + ayuda + error en línea (aria-describedby / aria-invalid).
import { useId, type ReactNode } from "react";

export const LABEL = "mb-1 block text-[13px] font-bold text-ink";
export const HELP = "mt-1 text-[11.5px] leading-[1.45] text-ink-2";
export const INPUT =
  "min-h-[42px] w-full min-w-0 rounded-lg border border-ink-3/50 bg-surface px-3 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-2/70 focus:border-accent focus:ring-[3px] focus:ring-accent/15 aria-[invalid=true]:border-crit aria-[invalid=true]:ring-[3px] aria-[invalid=true]:ring-crit/15";
export const SELECT = `${INPUT} cursor-pointer`;
export const SMALL_BTN =
  "rounded-lg border border-rule-strong bg-surface-2 px-3 py-1.5 text-[12px] font-bold text-ink transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50";

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1 text-[12px] font-semibold text-crit">
      {children}
    </p>
  );
}

type FieldProps = {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  className?: string;
  children: (a: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
};

/** Campo con label asociado, ayuda y error en línea. */
export function Field({ label, help, error, className = "", children }: FieldProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const errId = `${id}-err`;
  const describedBy = [help ? helpId : "", error ? errId : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {help && (
        <p id={helpId} className={HELP}>
          {help}
        </p>
      )}
      <FieldError id={errId}>{error}</FieldError>
    </div>
  );
}

/** Input de dinero con "$" al frente. Texto libre para aceptar comas; vacío = sin dato. */
export function MoneyInput({ id, value, onChange, describedBy, invalid, placeholder }: { id: string; value: string; onChange: (v: string) => void; describedBy?: string; invalid?: boolean; placeholder?: string }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-ink-2">
        $
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={`${INPUT} pl-7`}
      />
    </div>
  );
}

/** Opción grande seleccionable (estado / plan de salida). 👊 en la elegida, como en el handoff. */
export function ChoiceButton({ selected, onClick, children, tall = false }: { selected: boolean; onClick: () => void; children: ReactNode; tall?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 px-3 text-center text-[14px] font-bold text-ink transition-colors ${tall ? "min-h-[58px] py-3 sm:min-h-[60px]" : "min-h-[42px] py-2"} ${
        selected ? "border-accent bg-accent-soft shadow-[0_0_0_3px_rgba(99,91,255,.12)]" : "border-rule-strong bg-surface hover:border-accent"
      }`}
    >
      {selected && <span aria-hidden="true">👊</span>}
      <span>{children}</span>
    </button>
  );
}

export const fmtMoney = (n: number | null | undefined, cents = false) =>
  n === null || n === undefined || Number.isNaN(n)
    ? "—"
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(n);
export const fmtNum = (n: number | null | undefined, digits = 0) =>
  n === null || n === undefined || Number.isNaN(n) ? "—" : new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
export const fill = (tpl: string, vars: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
