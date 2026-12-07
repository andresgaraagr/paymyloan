"use client";

import { apiFetch } from "@/app/lib/apiFetch";
import { useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { FieldError } from "@/app/components/ambos/FormFeedback";
import { useProfileEdit } from "@/app/components/dashboards/settings/useProfileEdit";
import AddRoleCard from "@/app/components/ambos/AddRoleCard";
import { api } from "@/app/lib/apiFetch";
import type { SubscriptionView } from "@/app/types/api";
import Link from "next/link";

export default function BorrowerSettingsView() {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const [sub, setSub] = useState<SubscriptionView | null>(null);
  useEffect(() => {
    api<SubscriptionView>(API_ROUTES.subscription.me).then(setSub).catch(() => {});
  }, []);
  const until = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString(isEs ? "es" : "en") : "";
  const subText = !sub ? "—"
    : sub.status === "ACTIVE" && until ? (isEs ? `✓ Suscrito (próximo cobro ${until})` : `✓ Subscribed (next charge ${until})`)
    : sub.status === "CANCELLED" && sub.hasAccess ? (isEs ? `Cancelada (acceso hasta ${until})` : `Cancelled (access until ${until})`)
    : sub.status === "TRIALING" && sub.hasAccess ? (isEs ? `Prueba gratuita: ${sub.daysLeftInTrial} días` : `Free trial: ${sub.daysLeftInTrial} days left`)
    : (isEs ? "Sin suscripción" : "Not subscribed");
  const planName = !sub ? "—"
    : sub.status === "ACTIVE" ? t.billing.planName
    : sub.status === "CANCELLED" && sub.hasAccess ? `${t.billing.planName} (${isEs ? "cancelado" : "cancelled"})`
    : sub.status === "TRIALING" && sub.hasAccess ? (isEs ? "Prueba gratuita" : "Free trial")
    : (isEs ? "Sin suscripción" : "No subscription");
  const s = (t.dashboardLender as any).settings || (t.dashboardLender.mimic as any).settings;

  // Estado del usuario traído de la API real
  const [user, setUser] = useState<{ name?: string; email?: string; phone?: string | null } | null>(null);
  const pe = useProfileEdit(user, setUser);
  const [isLoading, setIsLoading] = useState(true);

  // Estados locales para los toggles de notificaciones
  const [toggles, setToggles] = useState([true, true, true, false]);

  const handleToggle = (index: number) => {
    const newToggles = [...toggles];
    newToggles[index] = !newToggles[index];
    setToggles(newToggles);
  };

  useEffect(() => {
    async function fetchUserData() {
      try {
        
        const res = await apiFetch(API_ROUTES.auth.me);
        const json = await res.json();
        
        if (json.success && json.data.user) {
          setUser(json.data.user);
        }
      } catch (error) {
        console.error("Error fetching user data for settings", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchUserData();
  }, []);

  if (isLoading) {
    return <div className="text-[13px] text-ink-3">Cargando configuración...</div>;
  }

  return (
    <div className="animate-in fade-in duration-300 max-w-[720px]">
      <div className="mb-[4px] text-[22px] font-[800] tracking-[-0.3px] text-ink">
        {s.title}
      </div>
      <div className="mb-[28px] text-[13px] text-ink-3">
        {s.sub}
      </div>

      {/* Verification banner */}
      <div className="mb-[16px] flex items-center justify-between rounded-[8px] border border-amber/30 bg-amber-soft p-[14px_18px]">
        <div className="text-[13px] font-[500] text-amber">
          <strong className="font-[700]">{s.verifyBanner.text1}</strong> {s.verifyBanner.text2}
        </div>
        <button className="whitespace-nowrap rounded-[6px] border-none bg-accent px-[16px] py-[7px] font-sans text-[12px] font-[700] text-accent-ink cursor-pointer hover:opacity-90">
          {s.verifyBanner.btn}
        </button>
      </div>

      {/* Profile */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.profile.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.profile.sub}</div>
            {pe.error && <div role="alert" className="text-[12px] text-[#dc2626]">{pe.error}</div>}
            {!pe.editing && pe.saved && <div role="status" className="text-[12px] font-medium text-success">{t.forms.profile.saved}</div>}
          </div>
          <div className="flex gap-[8px]">
            {pe.editing && <button onClick={pe.cancel} className="cursor-pointer rounded-[6px] border border-rule-strong bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3 transition-colors">{t.profileEdit.cancel}</button>}
            <button onClick={pe.editing ? pe.save : pe.start} disabled={pe.saving} className="cursor-pointer rounded-[6px] border border-rule-strong bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3 transition-colors">
              {pe.editing ? (pe.saving ? "…" : t.profileEdit.save) : s.profile.edit}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.name}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input value={pe.form.name} onChange={(e) => pe.setForm({ ...pe.form, name: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("name") ? "border-crit" : "border-[#e6ebf1]"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("name") ? true : undefined} /><FieldError message={pe.fieldError("name")} /></div> : <div className="text-[13px] text-ink-3">{user?.name || "John Smith"}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.phone}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input value={pe.form.phone} onChange={(e) => pe.setForm({ ...pe.form, phone: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("phone") ? "border-crit" : "border-[#e6ebf1]"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("phone") ? true : undefined} /><FieldError message={pe.fieldError("phone")} /></div> : <div className="text-[13px] text-ink-3">{user?.phone || s.profile.unassigned}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.email}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input type="text" placeholder="" value={pe.form.email} onChange={(e) => pe.setForm({ ...pe.form, email: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("email") ? "border-crit" : "border-[#e6ebf1]"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("email") ? true : undefined} /><FieldError message={pe.fieldError("email")} /></div> : <div className="text-[13px] text-ink-3">{user?.email || "john@example.com"}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.profile.pass}</div>
          {pe.editing ? <div className="flex flex-col items-end"><input type="password" placeholder={t.forms.profile.newPasswordPh} value={pe.form.newPassword} onChange={(e) => pe.setForm({ ...pe.form, newPassword: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("newPassword") ? "border-crit" : "border-[#e6ebf1]"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("newPassword") ? true : undefined} /><FieldError message={pe.fieldError("newPassword")} /></div> : <div className="text-[13px] text-ink-3">••••••••</div>}
        </div>
        {pe.needsCurrent && (
          <div className="flex items-center justify-between border-t border-rule p-[14px_22px]">
            <div className="text-[13px] font-[500] text-ink">{t.profileEdit.currentPassword}</div>
            <div className="flex flex-col items-end"><input type="password" placeholder={t.forms.profile.currentPasswordPh} value={pe.form.currentPassword} onChange={(e) => pe.setForm({ ...pe.form, currentPassword: e.target.value })} className={`w-[220px] rounded-[6px] border ${pe.fieldError("currentPassword") ? "border-crit" : "border-[#e6ebf1]"} px-[8px] py-[4px] text-[13px]`} aria-invalid={pe.fieldError("currentPassword") ? true : undefined} /><FieldError message={pe.fieldError("currentPassword")} /></div>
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
          <div className="text-[13px] font-[600] text-amber">{s.verification.unverified}</div>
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
              className={`relative h-[20px] w-[36px] shrink-0 cursor-pointer rounded-[10px] transition-colors ${toggles[i] ? 'bg-accent' : 'bg-rule-strong'}`}
            >
              <div className={`absolute top-[3px] h-[14px] w-[14px] rounded-full bg-surface shadow-sm transition-all ${toggles[i] ? 'left-[19px]' : 'left-[3px]'}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Billing */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.billing.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.billing.sub}</div>
          </div>
          <Link href="/billing" className="cursor-pointer rounded-[6px] border border-accent bg-accent px-[14px] py-[6px] font-sans text-[12px] font-[600] text-accent-ink no-underline hover:opacity-90 transition-opacity">
            {sub?.status === "ACTIVE" ? s.billing.manage : (isEs ? "Suscribirme" : "Subscribe")}
          </Link>
        </div>
        <div className="flex items-center justify-between border-b border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.billing.plan}</div>
          <div className="text-[13px] text-ink-3">
            <span className="inline-flex items-center gap-[5px] rounded-[20px] bg-surface-2 px-[10px] py-[3px] text-[11px] font-[700] text-ink-3 border border-rule">
              {planName}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between border-b border-rule p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.billing.subPlan}</div>
          <div className="text-[13px] text-ink-3">{subText}</div>
        </div>
        <div className="flex items-center justify-between p-[14px_22px]">
          <div className="text-[13px] font-[500] text-ink">{s.billing.method}</div>
          <div className="text-[13px] text-ink-3">{s.billing.none}</div>
        </div>
      </div>

      {/* Security Actions (Enlace a página independiente) */}
      <div className="mb-[16px] overflow-hidden rounded-[10px] border border-rule bg-surface">
        <div className="flex items-center justify-between border-b border-rule p-[18px_22px]">
          <div>
            <div className="text-[14px] font-[700] text-ink">{s.accountSecurity.title}</div>
            <div className="mt-[2px] text-[12px] text-ink-3">{s.accountSecurity.sub}</div>
          </div>
          <Link
            href="/borrowerDashboard/settings/security"
            className="cursor-pointer rounded-[6px] border border-rule-strong bg-surface px-[14px] py-[6px] font-sans text-[12px] font-[600] text-ink-2 hover:border-ink-3 transition-colors no-underline"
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
          <button className="cursor-pointer rounded-[6px] border border-crit/30 bg-surface px-[14px] py-[7px] font-sans text-[12px] font-[600] text-crit hover:bg-crit-soft transition-colors">
            {s.account.close}
          </button>
        </div>
      </div>
    </div>
  );
}