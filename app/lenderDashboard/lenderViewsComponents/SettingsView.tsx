"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { FieldError } from "@/app/components/ambos/FormFeedback";
import { useProfileEdit } from "@/app/components/dashboards/settings/useProfileEdit";
import AddRoleCard from "@/app/components/ambos/AddRoleCard";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function PortalAlerts() {
  const { t } = useSite();
  const s = t.uiV13.settings;
  const [on, setOn] = useState<boolean[]>(() => s.alerts.map(() => true));
  return (
    <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
      <div className="border-b border-rule p-[18px_22px]">
        <div className="text-[14px] font-[700] text-ink">{s.alertsTitle}</div>
        {s.alertsNote && <div className="mt-1 text-[12px] text-ink-3">{s.alertsNote}</div>}
      </div>
      {s.alerts.map((label, i) => (
        <div key={label} className="flex items-center justify-between border-b border-rule p-[14px_22px] last:border-b-0">
          <span className="text-[13px] text-ink">{label}</span>
          <button type="button" aria-pressed={on[i]} onClick={() => setOn((prev) => prev.map((v, idx) => idx === i ? !v : v))} className={`h-[20px] w-[36px] rounded-[10px] ${on[i] ? "bg-accent" : "bg-rule"}`}>
            <span className={`block h-[14px] w-[14px] rounded-full bg-surface ${on[i] ? "ml-[19px]" : "ml-[3px]"}`} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function SettingsView() {
  const { t, lang } = useSite();
  const s = (t.dashboardLender.mimic as any).settings;

  const [user, setUser] = useState<{ name?: string; email?: string; phone?: string | null; isTwoFactorEnabled?: boolean } | null>(null);
  const pe = useProfileEdit(user, setUser);
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Estados locales para los toggles de notificaciones
  const [toggles, setToggles] = useState([true, true, true, false]);

  const handleToggle = (index: number) => {
    const newToggles = [...toggles];
    newToggles[index] = !newToggles[index];
    setToggles(newToggles);
  };

  useEffect(() => {
    async function fetchSettingsData() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Obtener usuario
        const authRes = await fetch(`${BASE_URL}/api/auth/me`, { headers });
        const authJson = await authRes.json();
        if (authJson.success && authJson.data.user) {
          setUser(authJson.data.user);
        }

        // 2. Obtener empresas del prestamista
        const lenderRes = await fetch(`${BASE_URL}/api/lenders/me`, { headers });
        const lenderJson = await lenderRes.json();
        
        if (lenderJson.success && lenderJson.data?.lenderCompanies?.length > 0) {
          const companyId = lenderJson.data.lenderCompanies[0].id;
          
          // 3. Obtener estado de verificacion
          const verifRes = await fetch(`${BASE_URL}/api/lenders/me/companies/${companyId}/verification`, { headers });
          const verifJson = await verifRes.json();
          if (verifJson.success && verifJson.data) {
            setVerificationStatus(verifJson.data.status);
          }
        }
      } catch (error) {
        console.error("Error fetching settings data", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettingsData();
  }, []);

  const getVerificationDisplay = (status: string | null) => {
    if (status === "APPROVED") return { label: "Aprobado", color: "text-success" };
    if (status === "PENDING") return { label: "Pendiente", color: "text-amber" };
    if (status === "REJECTED") return { label: "Rechazado", color: "text-crit" };
    return { label: s.verification.unverified, color: "text-amber" };
  };

  if (isLoading) {
    return <div className="text-[13px] text-ink-3">Cargando configuracion...</div>;
  }

  const verifDisplay = getVerificationDisplay(verificationStatus);

  return (
    <div className="animate-in fade-in duration-300 max-w-[720px]">
      <div className="mb-[4px] text-[22px] font-[800] tracking-[-0.3px] text-ink">
        {s.title}
      </div>
      <div className="mb-[28px] text-[13px] text-ink-3">
        {s.sub}
      </div>

      {/* Profile */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.profile.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.profile.sub}</div>
            {pe.error && <div role="alert" className="text-[12px] text-crit">{pe.error}</div>}
            {!pe.editing && pe.saved && <div role="status" className="text-[12px] font-medium text-success">{t.forms.profile.saved}</div>}
          </div>
          <div className="flex gap-[8px]">
            {pe.editing && <button onClick={pe.cancel} className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3">{t.profileEdit.cancel}</button>}
            <button onClick={pe.editing ? pe.save : pe.start} disabled={pe.saving} className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3">
              {pe.editing ? (pe.saving ? "…" : t.profileEdit.save) : s.profile.edit}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.name}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input value={pe.form.name} onChange={(e) => pe.setForm({ ...pe.form, name: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("name") ? "border-crit" : "border-rule"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("name") ? true : undefined} /><FieldError message={pe.fieldError("name")} /></div> : <div className="text-[13px] text-ink-3">{user?.name || "N/A"}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.phone}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input value={pe.form.phone} onChange={(e) => pe.setForm({ ...pe.form, phone: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("phone") ? "border-crit" : "border-rule"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("phone") ? true : undefined} /><FieldError message={pe.fieldError("phone")} /></div> : <div className="text-[13px] text-ink-3">{user?.phone || s.profile.unassigned}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.email}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input type="text" placeholder="" value={pe.form.email} onChange={(e) => pe.setForm({ ...pe.form, email: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("email") ? "border-crit" : "border-rule"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("email") ? true : undefined} /><FieldError message={pe.fieldError("email")} /></div> : <div className="text-[13px] text-ink-3">{user?.email || "N/A"}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.pass}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input type="password" placeholder={t.forms.profile.newPasswordPh} value={pe.form.newPassword} onChange={(e) => pe.setForm({ ...pe.form, newPassword: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("newPassword") ? "border-crit" : "border-rule"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("newPassword") ? true : undefined} /><FieldError message={pe.fieldError("newPassword")} /></div> : <div className="text-[13px] text-ink-3">••••••••</div>}
        </div>
        {pe.needsCurrent && (
          <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
            <div className="text-[13px] font-[500] text-ink">{t.profileEdit.currentPassword}</div>
            <div className="flex flex-col items-end"><input type="password" placeholder={t.forms.profile.currentPasswordPh} value={pe.form.currentPassword} onChange={(e) => pe.setForm({ ...pe.form, currentPassword: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("currentPassword") ? "border-crit" : "border-rule"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("currentPassword") ? true : undefined} /><FieldError message={pe.fieldError("currentPassword")} /></div>
          </div>
        )}
      </div>

      <AddRoleCard />

      {/* Verification */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.verification.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.verification.sub}</div>
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.verification.biz}</div>
          <div className={`text-[13px] font-[600] ${verifDisplay.color}`}>{verifDisplay.label}</div>
        </div>
        <div className="flex items-center justify-between p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.verification.id}</div>
          <div className="text-[13px] font-[600] text-amber">{s.verification.unverified}</div>
        </div>
      </div>

      {/* Notifications */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.notifs.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.notifs.sub}</div>
          </div>
        </div>
        
        {[s.notifs.offer, s.notifs.status, s.notifs.approved, s.notifs.news].map((label, i) => (
          <div key={i} className={`flex items-center justify-between p-[14px_22px] ${i !== 3 ? 'border-b border-rule' : ''}`}>
            <div className="text-[13px] font-[500] text-ink">{label}</div>
            <div 
              onClick={() => handleToggle(i)}
              className={`relative h-[20px] w-[36px] shrink-0 cursor-pointer rounded-[10px] transition-colors ${toggles[i] ? 'bg-accent' : 'bg-rule'}`}
            >
              <div className={`absolute top-[3px] h-[14px] w-[14px] rounded-full bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.15)] transition-all ${toggles[i] ? 'left-[19px]' : 'left-[3px]'}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="mb-[16px] rounded-[10px] border border-rule bg-accent-soft p-[14px_22px] text-[13px] font-bold text-accent">
        {t.uiV13.planChip}
      </div>
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface p-[18px_22px]">
        <div className="text-[14px] font-[700] text-ink">{t.uiV13.settings.invitedTitle}</div>
        <p className="mt-2 text-[12px] text-ink-3">{t.uiV13.settings.invitedEmpty}</p>
      </div>
      <div id="calendar" className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface p-[18px_22px]">
        <div className="text-[14px] font-[700] text-ink">{t.uiV13.settings.calendar}</div>
        <p className="mt-2 text-[12px] text-ink-3">{t.uiV13.settings.calendarSoon}</p>
        <Link href="/lenderDashboard/verification" className="mt-2 inline-block text-[13px] font-semibold text-accent">{t.uiV13.settings.identity}</Link>
      </div>
      <PortalAlerts />

      {/* Lending Box (antes "Preferences"): salio del menu lateral en v1.13; se llega desde aqui */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.lendingBox.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.lendingBox.sub}</div>
          </div>
          <Link
            href="/lenderDashboard/preferences"
            className="shrink-0 cursor-pointer rounded-[6px] border border-rule bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3 hover:bg-bg no-underline transition-colors"
          >
            {s.lendingBox.button}
          </Link>
        </div>
      </div>

      {/* Security Actions (Redirige a la nueva ruta) */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.accountSecurity.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.accountSecurity.sub}</div>
          </div>
          <Link 
            href="/lenderDashboard/settings/security"
            className="cursor-pointer rounded-[6px] border border-rule bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3 hover:bg-bg no-underline transition-colors"
          >
            {s.accountSecurity.buttonLabel}
          </Link>
        </div>
      </div>

      {/* Danger zone */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.account.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.account.sub}</div>
          </div>
        </div>
        <div className="p-[14px_22px]">
          <button className="cursor-pointer rounded-[6px] border border-crit bg-surface px-[14px] py-[7px] font-sans text-[12px] font-[600] text-crit hover:bg-crit-soft">
            {s.account.close}
          </button>
        </div>
      </div>
    </div>
  );
}