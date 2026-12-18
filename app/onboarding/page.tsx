"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { StatusPill } from "@/app/components/ui";
import { notify } from "@/app/components/ambos/Toast";
import TwoFactorSetupModal from "@/app/components/dashboards/settings/TwoFactorSetupModal";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";

function OnboardingContent() {
  const { t, appMode } = useSite();
  const o = t.onboarding;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"verification" | "contact" | "banking">("verification");

  const [user, setUser] = useState({
    name: "",
    roleLabel: appMode === "borrower" ? "Borrower" : "Lender",
    email: "",
    phone: "",
    twoFa: false,
  });
  const [entityStatus, setEntityStatus] = useState<string | null>(null);
  const [setup2fa, setSetup2fa] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await api<{ user: { name: string; role: string; email: string; phone: string | null; isTwoFactorEnabled: boolean }; roles?: string[]; lenderProfile?: { lenderCompanies?: { id: string }[] } }>(API_ROUTES.auth.me);
        if (cancelled) return;
        const u = me.user;
        setUser({
          name: u.name,
          roleLabel: u.role,
          email: u.email,
          phone: u.phone || "",
          twoFa: !!u.isTwoFactorEnabled,
        });
        const lender = u.role === "LENDER" || appMode === "lender";
        if (lender) {
          const companyId = me.lenderProfile?.lenderCompanies?.[0]?.id;
          if (companyId) {
            const v = await api<{ status?: string } | null>(API_ROUTES.lenders.meCompanyVerification(companyId));
            if (!cancelled) setEntityStatus(v?.status ?? null);
          }
        } else {
          const v = await api<{ status?: string } | null>(API_ROUTES.borrowers.meVerification);
          if (!cancelled) setEntityStatus(v?.status ?? null);
        }
      } catch (err) {
        console.error("Error fetching user data", err);
      }
    })();
    return () => { cancelled = true; };
  }, [appMode]);

  // Textos de carga/vacio desde el diccionario para que sigan el idioma elegido.
  const loaded = user.email !== "";
  const nameText = loaded ? user.name : t.messages.loading;
  const emailText = loaded ? user.email : t.messages.loading;
  const phoneText = loaded ? (user.phone || t.messages.notProvided) : t.messages.loading;

  const handleComplete = () => {
    router.push(appMode === "lender" ? "/lenderDashboard" : "/borrowerDashboard");
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Background Gradient (Aurora effect from Stripe mockups) */}
      <div 
        className="fixed inset-0 -z-10 bg-bg transition-colors"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 20% 50%, rgba(99,91,255,.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(99,91,255,.1) 0%, transparent 45%),
            radial-gradient(ellipse at 60% 80%, rgba(255,100,60,.08) 0%, transparent 45%),
            radial-gradient(ellipse at 90% 60%, rgba(255,160,50,.1) 0%, transparent 40%)
          `
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-5">
        <Link href="/" className="font-serif text-[20px] font-extrabold tracking-[-0.5px] text-accent no-underline">
          PayMy<span className="text-ink">Loan</span>.ai
        </Link>
        <button 
          onClick={handleComplete}
          className="text-sm font-medium text-accent transition-colors hover:text-ink hover:underline"
        >
          {o.topSkip}
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-1 items-start justify-center p-5 pb-16">
        <div className="w-full max-w-[560px] rounded-xl border border-rule bg-surface p-10 shadow-[0_4px_40px_rgba(0,0,0,0.08)] sm:p-12">
          
          <h1 className="mb-2 text-[22px] font-bold tracking-tight text-ink">
            {o.title}
          </h1>
          <p className="mb-6 text-[14px] leading-relaxed text-ink-2">
            {o.subtitle}
          </p>

          {/* Role Context Bar */}
          <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-rule bg-surface-2 px-4 py-3 text-[13px] text-ink-2">
            <div className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
            <span>
              {o.roleBar.signedInAs} <strong className="text-ink">{nameText}</strong> — {user.roleLabel} {o.roleBar.account}
            </span>
            <Link href="/login" className="ml-auto text-xs font-medium text-accent hover:underline">
              {o.roleBar.switchRole}
            </Link>
          </div>

          {/* Alert */}
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-amber/30 bg-amber-soft p-3.5 text-[13px] leading-relaxed text-amber">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{o.alert}</span>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex border-b border-rule">
            {(["verification", "contact", "banking"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 px-4 py-2.5 text-sm transition-all ${
                  activeTab === tab 
                    ? "border-accent font-semibold text-accent" 
                    : "border-transparent font-medium text-ink-3 hover:text-ink"
                }`}
              >
                {o.tabs[tab]}
              </button>
            ))}
          </div>

          {/* Verification Tab */}
          {activeTab === "verification" && (
            <div className="flex animate-in fade-in flex-col gap-0 duration-300">
              <MethodRow 
                title={o.verification.govId}
                desc={o.verification.govIdDesc}
                badge={<StatusPill status="default" label={o.badges.notVerified} />}
                actionLabel={o.actions.upload}
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
              <MethodRow 
                title={o.verification.authApp}
                desc={o.verification.authAppDesc}
                badge={<StatusPill status={user.twoFa ? "success" : "default"} label={user.twoFa ? o.badges.verified : o.badges.notVerified} />}
                actionLabel={o.actions.add}
                onAction={() => setSetup2fa(true)}
              />
              <MethodRow 
                title={o.verification.phoneSms}
                desc={<span className="rounded bg-surface-2 px-2 py-0.5 font-mono text-ink">{phoneText}</span>}
                badge={<StatusPill status="default" label={o.badges.notVerified} />}
                actionLabel={o.actions.update}
                secondary
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
              <MethodRow 
                title={o.verification.entityDocs}
                desc={o.verification.entityDocsDesc}
                badge={<StatusPill status={entityStatus === "APPROVED" ? "success" : "warning"} label={entityStatus === "APPROVED" ? o.badges.verified : entityStatus === "PENDING" ? o.badges.pending : o.badges.notVerified} />}
                actionLabel={o.actions.upload}
                isLast
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
            </div>
          )}

          {/* Contact Tab */}
          {activeTab === "contact" && (
            <div className="flex animate-in fade-in flex-col gap-0 duration-300">
              <MethodRow 
                title={o.contact.email}
                desc={<span className="text-ink">{emailText}</span>}
                badge={<StatusPill status="default" label={o.badges.notVerified} />}
                actionLabel={o.actions.update}
                secondary
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
              <MethodRow 
                title={o.contact.phone}
                desc={<span className="rounded bg-surface-2 px-2 py-0.5 font-mono text-ink">{phoneText}</span>}
                badge={<StatusPill status="default" label={user.phone ? o.badges.pending : o.badges.notVerified} />}
                actionLabel={o.actions.update}
                secondary
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
              <MethodRow 
                title={o.contact.mailing}
                desc={o.contact.mailingDesc}
                actionLabel={o.actions.add}
                isLast
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
            </div>
          )}

          {/* Banking Tab */}
          {activeTab === "banking" && (
            <div className="flex animate-in fade-in flex-col gap-0 duration-300">
              <MethodRow 
                title={o.banking.bankAcc}
                desc={o.banking.bankAccDesc}
                actionLabel={o.actions.connect}
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
              <MethodRow 
                title={o.banking.wireInst}
                desc={o.banking.wireInstDesc}
                actionLabel={o.actions.add}
                isLast
                onAction={() => notify("warning", t.messages.comingSoon)}
              />
            </div>
          )}

          <TwoFactorSetupModal isOpen={setup2fa} onClose={() => setSetup2fa(false)} onSuccess={() => { setSetup2fa(false); setUser((u) => ({ ...u, twoFa: true })); }} />
          <button 
            onClick={handleComplete}
            className="mt-8 w-full rounded-lg bg-accent px-5 py-3.5 text-[15px] font-bold text-accent-ink shadow-md transition-all hover:translate-y-[-1px] hover:bg-blue-700 hover:shadow-[0_4px_14px_rgba(37,99,235,0.3)]"
          >
            {o.cta} &rarr;
          </button>
        </div>
      </div>

      {/* Footer Links */}
      <div className="relative z-10 flex items-center justify-between border-t border-rule bg-bg/50 px-8 py-5 text-xs text-ink-3 backdrop-blur-sm">
        <span>&copy; {new Date().getFullYear()} PayMyLoan.ai</span>
        <div className="flex gap-4">
          <Link href="/aviso-de-privacidad" className="transition-colors hover:text-ink">Privacy & Terms</Link>
          <Link href="#" className="transition-colors hover:text-ink">Contact support</Link>
        </div>
      </div>
    </div>
  );
}

// Row component for consistent list rendering
function MethodRow({ 
  title, 
  desc, 
  badge, 
  actionLabel, 
  secondary = false,
  isLast = false,
  onAction,
}: { 
  title: string; 
  desc: React.ReactNode; 
  badge?: React.ReactNode; 
  actionLabel: string; 
  secondary?: boolean;
  isLast?: boolean;
  onAction?: () => void;
}) {
  return (
    <div className={`flex items-start gap-3 py-4 ${!isLast ? 'border-b border-rule' : ''}`}>
      <div className="flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-[14px] font-semibold text-ink">{title}</span>
          {badge}
        </div>
        <div className="text-[13px] leading-relaxed text-ink-3">{desc}</div>
      </div>
      <button 
        type="button"
        onClick={onAction}
        className={`mt-0.5 shrink-0 whitespace-nowrap rounded-md border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
          secondary 
            ? "border-rule-strong bg-surface text-ink-2 hover:border-ink hover:text-ink" 
            : "border-rule-strong bg-surface text-ink hover:border-ink hover:bg-surface-2"
        }`}
      >
        {actionLabel}
      </button>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <SiteShell isMinimal={true}>
      <OnboardingContent />
    </SiteShell>
  );
}