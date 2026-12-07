"use client";

import type { ReactNode } from "react";

// Estilos que ya usa el sitio para errores y avisos (ver LenderDetailDrawer, AddRoleCard,
// register): texto pequeño en `crit` bajo el campo, y cajas `*-soft` a nivel formulario.

// Clase para el borde del input con error (misma que register/page.tsx).
export const INPUT_ERROR_CLASS = "border-crit focus:border-crit focus:ring-crit/10";

// Error en linea bajo un campo. `id` sirve para aria-describedby del input.
export function FieldError({ id, message }: { id?: string; message?: string | null }) {
  if (!message) return null;
  return (
    <span id={id} className="mt-1 block text-xs font-medium text-crit">
      {message}
    </span>
  );
}

const TONES = {
  error: "bg-crit-soft text-crit",
  success: "bg-success-soft text-success",
  warning: "border border-amber/30 bg-amber-soft text-ink",
} as const;

// Mensaje a nivel formulario: error del back, confirmacion de exito o aviso.
export function FormMessage({
  type = "error",
  children,
  className = "",
}: {
  type?: keyof typeof TONES;
  children?: ReactNode;
  className?: string;
}) {
  if (!children) return null;
  return (
    <div role={type === "error" ? "alert" : "status"} className={`rounded-lg p-3 text-[13px] font-medium ${TONES[type]} ${className}`}>
      {children}
    </div>
  );
}
