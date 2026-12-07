"use client";

import { useSyncExternalStore } from "react";
import { useSite } from "@/app/components/layout/SiteShell";

// Aviso flotante con el estilo del sitio, para reemplazar alert() cuando no hay un formulario
// donde mostrar el mensaje en linea (p. ej. justo antes de router.push, o en un boton suelto).
// El estado vive a nivel de modulo: sobrevive a la navegacion entre layouts (cada uno monta su SiteShell).
// Uso: notify("success", t.forms.x.saved)  — el texto siempre viene del diccionario.

type ToastType = "success" | "error" | "warning";
type Toast = { id: number; type: ToastType; text: string };

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function dismiss(id: number) {
  toasts = toasts.filter((x) => x.id !== id);
  emit();
}

export function notify(type: ToastType, text: string, ms = 6000) {
  const id = nextId++;
  toasts = [...toasts, { id, type, text }];
  emit();
  if (ms > 0) setTimeout(() => dismiss(id), ms);
  return id;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY: Toast[] = [];

const TONES: Record<ToastType, string> = {
  error: "border-crit/30 bg-crit-soft text-crit",
  success: "border-success/30 bg-success-soft text-success",
  warning: "border-amber/30 bg-amber-soft text-ink",
};

// Se renderiza una vez, en el SiteShell de más afuera (ver isNested en SiteShell).
export function Toaster() {
  const { t } = useSite();
  const list = useSyncExternalStore(subscribe, () => toasts, () => EMPTY);
  if (!list.length) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      {list.map((x) => (
        <div
          key={x.id}
          role={x.type === "error" ? "alert" : "status"}
          className={`pointer-events-auto flex items-start gap-3 rounded-lg border p-3 text-[13px] font-medium shadow-lg ${TONES[x.type]}`}
        >
          <span className="flex-1">{x.text}</span>
          <button type="button" onClick={() => dismiss(x.id)} aria-label={t.messages.close} className="shrink-0 opacity-70 hover:opacity-100">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
