"use client";

import { useCallback, useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import TwoFactorSetupModal from "@/app/components/dashboards/settings/TwoFactorSetupModal";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import type { Me } from "@/app/types/api";

// El 2FA es obligatorio para Borrower y Lender: sin el, el back rechaza sus escrituras
// con TWO_FACTOR_REQUIRED, asi que no se muestra el contenido hasta activarlo.
export default function TwoFactorGate({ children }: { children: React.ReactNode }) {
  const { lang } = useSite();
  const isEs = lang === "es";
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);

  const check = useCallback(() => {
    api<Me>(API_ROUTES.auth.me)
      .then((me) => setEnabled(me?.user?.isTwoFactorEnabled !== false))
      // Si /me falla no se bloquea aqui: el back sigue exigiendo el 2FA.
      .catch(() => setEnabled(true));
  }, []);
  useEffect(check, [check]);

  if (enabled === null) return null;
  if (enabled) return <>{children}</>;

  return (
    <div className="mx-auto mt-6 max-w-md rounded-xl border border-rule bg-surface p-6 text-center">
      <h2 className="mb-2 text-lg font-bold text-ink">{isEs ? "Activa la verificación en dos pasos" : "Turn on two-factor authentication"}</h2>
      <p className="mb-5 text-sm text-ink-2">
        {isEs
          ? "Para proteger tu cuenta, necesitas activarla antes de continuar. Usa una app como Google Authenticator o Authy."
          : "To protect your account, you need to turn it on before you continue. Use an app like Google Authenticator or Authy."}
      </p>
      <button type="button" onClick={() => setOpen(true)} className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-accent-ink hover:opacity-90">
        {isEs ? "Configurar 2FA" : "Set up 2FA"}
      </button>
      <TwoFactorSetupModal isOpen={open} onClose={() => setOpen(false)} onSuccess={check} />
    </div>
  );
}
