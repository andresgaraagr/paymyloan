"use client";

import { useCallback, useRef, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";

type ConfirmOptions = { title?: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean };

// Reemplazo de window.confirm con el estilo de los modales del sitio (UsersTable/AddRoleCard).
// Uso: const [confirm, confirmDialog] = useConfirm();  ...  if (!(await confirm({ message }))) return;
// y renderizar {confirmDialog} en el componente.
export function useConfirm() {
  const { t } = useSite();
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback((o: ConfirmOptions) => {
    resolver.current?.(false);
    setOpts(o);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpts(null);
  };

  const dialog = opts ? (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      onKeyDown={(e) => e.key === "Escape" && close(false)}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-[420px] rounded-2xl border border-rule bg-surface p-6 shadow-2xl">
        <h2 id="confirm-dialog-title" className="mb-2 text-lg font-black text-ink">
          {opts.title ?? t.confirmDialog.title}
        </h2>
        <p id="confirm-dialog-message" className="mb-6 text-[14px] text-ink-2">
          {opts.message}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => close(false)}
            className="flex-1 rounded-lg border border-rule px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2"
          >
            {opts.cancelLabel ?? t.confirmDialog.cancel}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => close(true)}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition-opacity hover:opacity-90 ${opts.danger ? "bg-crit text-white" : "bg-accent text-accent-ink"}`}
          >
            {opts.confirmLabel ?? t.confirmDialog.confirm}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return [confirm, dialog] as const;
}

type PromptOptions = {
  title?: string;
  message?: string;
  label: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Si es obligatorio, se valida en linea con t.validation.required. */
  required?: boolean;
  multiline?: boolean;
  maxLength?: number;
  danger?: boolean;
};

// Reemplazo de window.prompt con el mismo modal: devuelve el texto (sin espacios extremos) o null si se cancela.
// Uso: const [prompt, promptDialog] = usePrompt();  const reason = await prompt({ label, required: true });
export function usePrompt() {
  const { t } = useSite();
  const [opts, setOpts] = useState<PromptOptions | null>(null);
  const [value, setValue] = useState("");
  const [showError, setShowError] = useState(false);
  const resolver = useRef<((v: string | null) => void) | null>(null);

  const prompt = useCallback((o: PromptOptions) => {
    resolver.current?.(null);
    setOpts(o);
    setValue("");
    setShowError(false);
    return new Promise<string | null>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (v: string | null) => {
    resolver.current?.(v);
    resolver.current = null;
    setOpts(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (opts?.required && !value.trim()) return setShowError(true);
    close(value.trim());
  };

  const fieldClass = `w-full rounded-lg border bg-surface-2 px-3 py-2 text-[13px] text-ink outline-none focus:border-accent ${showError ? "border-crit" : "border-rule"}`;
  const dialog = opts ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-dialog-title"
      onKeyDown={(e) => e.key === "Escape" && close(null)}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
    >
      <form onSubmit={submit} noValidate className="w-full max-w-[440px] rounded-2xl border border-rule bg-surface p-6 shadow-2xl">
        <h2 id="prompt-dialog-title" className="mb-2 text-lg font-black text-ink">
          {opts.title ?? t.confirmDialog.title}
        </h2>
        {opts.message && <p className="mb-4 text-[14px] text-ink-2">{opts.message}</p>}
        <label htmlFor="prompt-dialog-input" className="mb-1 block text-[11px] font-bold text-ink-3">
          {opts.label}
        </label>
        {opts.multiline ? (
          <textarea
            id="prompt-dialog-input"
            autoFocus
            value={value}
            maxLength={opts.maxLength}
            placeholder={opts.placeholder}
            onChange={(e) => { setValue(e.target.value); setShowError(false); }}
            aria-invalid={showError || undefined}
            className={`${fieldClass} h-24 resize-none`}
          />
        ) : (
          <input
            id="prompt-dialog-input"
            autoFocus
            value={value}
            maxLength={opts.maxLength}
            placeholder={opts.placeholder}
            onChange={(e) => { setValue(e.target.value); setShowError(false); }}
            aria-invalid={showError || undefined}
            className={fieldClass}
          />
        )}
        {showError && <span className="mt-1 block text-xs font-medium text-crit">{t.validation.required}</span>}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => close(null)}
            className="flex-1 rounded-lg border border-rule px-4 py-2.5 text-sm font-bold text-ink hover:bg-surface-2"
          >
            {opts.cancelLabel ?? t.confirmDialog.cancel}
          </button>
          <button
            type="submit"
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-bold transition-opacity hover:opacity-90 ${opts.danger ? "bg-crit text-white" : "bg-accent text-accent-ink"}`}
          >
            {opts.confirmLabel ?? t.confirmDialog.confirm}
          </button>
        </div>
      </form>
    </div>
  ) : null;

  return [prompt, dialog] as const;
}
