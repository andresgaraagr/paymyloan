"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import TwoFactorSetupModal from "@/app/components/dashboards/settings/TwoFactorSetupModal";
import { notify } from "@/app/components/ambos/Toast";
import { useConfirm } from "@/app/components/ambos/ConfirmDialog";
import { apiErrorMessage, apiErrorFromBody } from "@/app/lib/apiErrors";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function AccountSecurityView() {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const s = (t.dashboardLender.mimic as any).settings.accountSecurity;

  const [user, setUser] = useState<{ email?: string; phone?: string | null; isTwoFactorEnabled?: boolean } | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRevoking, setIsRevoking] = useState(false);
  const [isTwoFactorModalOpen, setIsTwoFactorModalOpen] = useState(false);

  // Puedes simular esta alerta de seguridad pasandola a true para pruebas
  const isSuspiciousAlertOpen = false; 

  const handleTwoFactorSuccess = async () => {
    try {
      const token = localStorage.getItem("accessToken") || "";
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success && json.data?.user) {
        setUser(json.data.user);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("accessToken") || "";
        const headers = { Authorization: `Bearer ${token}` };

        const [authRes, logsRes] = await Promise.all([
          fetch(`${BASE_URL}/api/auth/me`, { headers }),
          fetch(`${BASE_URL}/api/audit-logs?pageSize=3`, { headers })
        ]);

        const authJson = await authRes.json();
        const logsJson = await logsRes.json();

        if (authJson.success && authJson.data?.user) {
          setUser(authJson.data.user);
        }
        if (logsJson.success && logsJson.data?.items) {
          setAuditLogs(logsJson.data.items);
        }
      } catch (err) {
        console.error("Error fetching security data", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const [confirm, confirmDialog] = useConfirm();
  const fs = t.forms.sessions;
  const handleFreeze = () => notify("success", t.forms.toasts.mockAction.replace("{action}", s.freezeTitle));
  
  const handleRevokeAll = async () => {
    if (!(await confirm({ message: fs.revokeAllConfirm, confirmLabel: fs.logoutAllLabel, danger: true }))) return;
    setIsRevoking(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const res = await fetch(`${BASE_URL}/api/auth/logout-all`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        notify("success", fs.revoked);
      } else {
        notify("error", apiErrorMessage(t.apiErrors, apiErrorFromBody(await res.json().catch(() => null), res.status, fs.revokeError)));
      }
    } catch (err) {
      console.error(err);
      notify("error", apiErrorMessage(t.apiErrors, err));
    } finally {
      setIsRevoking(false);
    }
  };

  const formatLogDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(isEs ? "es-MX" : "en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (isLoading) {
    return <div className="text-[13px] text-ink-3">Cargando configuración de seguridad...</div>;
  }

  return (
    <div className="animate-in fade-in duration-300 max-w-[720px]">
      <div className="mb-[24px] flex items-center justify-between">
        <div>
          <div className="mb-[4px] text-[22px] font-[800] tracking-[-0.3px] text-ink">
            {s.title}
          </div>
          <div className="text-[13px] text-ink-3">
            {s.sub}
          </div>
        </div>
        <Link 
          href="/lenderDashboard/settings"
          className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-[#aab7c4] no-underline transition-colors"
        >
          {s.back}
        </Link>
      </div>

      {/* Alerta Sospechosa (Opcional) */}
      {isSuspiciousAlertOpen && (
        <div className="mb-[16px] flex items-start gap-5 rounded-xl border-2 border-red-500 bg-red-50 p-6 sm:p-7">
          <div>
            <div className="mb-1.5 text-[18px] font-extrabold text-red-600">
              {s.alertTitle}
            </div>
            <div className="text-[14px] leading-relaxed text-ink-2">
              {s.alertSub} <strong className="text-red-600 font-bold">1-800-PAYMYLOAN</strong>.
            </div>
          </div>
        </div>
      )}

      {/* Banner de Congelamiento */}
      <div className="mb-[16px] flex flex-col items-start justify-between gap-5 rounded-xl bg-brand-dark p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="text-white">
          <strong className="mb-1 block text-[15px] font-extrabold">{s.freezeTitle}</strong>
          <span className="text-[13px] text-ink-3">{s.freezeSub}</span>
        </div>
        <button 
          onClick={handleFreeze}
          className="shrink-0 whitespace-nowrap rounded-md bg-red-600 px-6 py-3 text-[14px] font-bold text-white transition-opacity hover:opacity-90 border-none cursor-pointer"
        >
          {s.freezeBtn}
        </button>
      </div>

      {/* Sesiones Activas */}
      <div className="mb-[16px] rounded-xl border border-rule bg-surface p-7 shadow-sm transition-colors">
        <div className="mb-4 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <div className="h-2 w-2 shrink-0 rounded-full bg-accent"></div>
          {s.sessionsTitle}
        </div>
        <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-ink-3">
          {s.loggedInDev}
        </div>
        
        <div className="flex items-center justify-between border-b border-rule py-2.5 text-[13px]">
          <div>
            <div className="font-bold text-ink">
              {isEs ? "Navegador Actual" : "Current Browser"} 
              <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                {s.thisDevice}
              </span>
            </div>
            <div className="text-[12px] text-ink-3">Activo ahora</div>
          </div>
          <button disabled className="rounded-md border-[1.5px] border-rule bg-surface px-4 py-2 text-[13px] font-bold text-ink-3 opacity-50 cursor-not-allowed">
            {s.current}
          </button>
        </div>
        <div className="mt-4">
          <button 
            onClick={handleRevokeAll}
            disabled={isRevoking}
            className="w-full rounded-md bg-red-600 py-2.5 text-[13px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50 border-none cursor-pointer"
          >
            {isRevoking ? "Cerrando sesiones..." : s.revokeAll}
          </button>
        </div>
      </div>

      {/* Acciones de Seguridad */}
      <div className="mb-[16px] rounded-xl border border-rule bg-surface p-7 shadow-sm transition-colors">
        <div className="mb-4 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <div className="h-2 w-2 shrink-0 rounded-full bg-accent"></div>
          {s.secActionsTitle}
        </div>
        {[
          { label: s.password, meta: isEs ? "Recomendamos usar una contraseña fuerte" : "We recommend using a strong password" },
          { label: s.phone, meta: user?.phone ? `${user.phone} - ${user?.isTwoFactorEnabled ? '2FA Activo' : '2FA Inactivo'}` : (isEs ? "No proporcionado" : "Not provided") },
          { label: s.email, meta: user?.email || "N/A" },
          { label: s.bank, meta: "Cuenta pendiente de configuración" }
        ].map((item, idx) => (
          <div key={idx} className="flex items-center justify-between border-b border-rule py-3 last:border-0 last:pb-0">
            <div>
              <strong className="block text-[14px] font-bold text-ink">{item.label}</strong>
              <span className="text-[12px] text-ink-3">{item.meta}</span>
            </div>
            <button className="rounded-md border-[1.5px] border-rule bg-surface px-4 py-2 text-[13px] font-bold text-ink-2 transition-colors hover:border-accent hover:text-accent cursor-pointer">
              {s.change}
            </button>
          </div>
        ))}
        <div className="mt-4 rounded-lg bg-accent-soft px-4 py-3.5 text-[13px] leading-relaxed text-ink-2">
          <strong className="text-accent">{s.secCallout}</strong> {s.secCalloutSub}
        </div>

        {!user?.isTwoFactorEnabled && (
          <div className="mt-4 border-t border-rule pt-4">
            <button 
              onClick={() => setIsTwoFactorModalOpen(true)}
              className="rounded-md bg-accent px-5 py-2.5 text-[13px] font-bold text-white transition-opacity hover:opacity-90 border-none cursor-pointer"
            >
              {isEs ? "Configurar 2FA ahora" : "Set up 2FA now"}
            </button>
          </div>
        )}
      </div>

      {/* Eventos Recientes */}
      <div className="mb-[16px] rounded-xl border border-rule bg-surface p-7 shadow-sm transition-colors">
        <div className="mb-4 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <div className="h-2 w-2 shrink-0 rounded-full bg-accent"></div>
          {s.eventsTitle}
        </div>
        
        {auditLogs.length === 0 ? (
          <div className="py-4 text-center text-sm text-ink-3">Sin eventos recientes.</div>
        ) : (
          auditLogs.map((log) => (
            <div key={log.id} className="flex items-center justify-between border-b border-rule py-2.5 text-[13px] last:border-0">
              <div>
                <div className="font-bold text-ink uppercase text-[11px] tracking-wider">{log.action.replace(/_/g, " ")}</div>
                <div className="text-[12px] text-ink-3">{formatLogDate(log.createdAt)}</div>
              </div>
              <span className="text-[12px] font-bold text-green-700">{s.confirmed}</span>
            </div>
          ))
        )}
      </div>

      {/* Contacto de Emergencia */}
      <div className="rounded-xl border border-rule-strong bg-accent-soft p-7 shadow-sm transition-colors">
        <div className="mb-2 flex items-center gap-2.5 text-[15px] font-extrabold text-ink">
          <div className="h-2 w-2 shrink-0 rounded-full bg-red-500"></div>
          {s.emergencyTitle}
        </div>
        <div className="text-[14px] leading-relaxed text-ink-2">
          {s.emergencyText1} <strong className="text-ink font-bold">1-800-PAYMYLOAN</strong>
          <br />
          {s.emergencyText2}
        </div>
      </div>

      <TwoFactorSetupModal
        isOpen={isTwoFactorModalOpen}
        onClose={() => setIsTwoFactorModalOpen(false)}
        onSuccess={handleTwoFactorSuccess}
      />
      {confirmDialog}
    </div>
  );
}