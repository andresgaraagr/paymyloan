"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Lock, Landmark, Building2, LogOut } from "lucide-react";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
//import RegisterForm from "@/app/components/landing/RegisterForm"; //para cuando termine version beta
import PreRegisterForm from "@/app/components/landing/PreRegisterForm";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api, cerrarSesion } from "@/app/lib/apiFetch";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type ValidationError } from "@/app/lib/validation";
import { FieldError, INPUT_ERROR_CLASS } from "@/app/components/ambos/FormFeedback";
import { ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE, isDualLenderBorrower, savedDashboardFor } from "@/app/lib/roles";
import type { Me } from "@/app/types/api";

function LoginContent() {
  const { t: siteT } = useSite();
  const t = siteT.loginPage;
  const router = useRouter();
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estados para credenciales
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Estados de UI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"email" | "password" | "code", ValidationError>>>({});
  const fieldMsg = (k: "email" | "password" | "code") => validationMessage(siteT.validation, fieldErrors[k]);

  // Estados para 2FA
  const [needs2FA, setNeeds2FA] = useState(false);
  const [pendingToken, setPendingToken] = useState("");
  const [totpCode, setTotpCode] = useState("");

  // Estado para selector de rol previo a SSO
  const [ssoRole, setSsoRole] = useState<"lender" | "borrower">("lender");

  // Estado para modal de seleccion de dashboard en usuarios duales
  const [showRoleModal, setShowRoleModal] = useState(false);

  // Si el usuario recarga /login con sesion activa, recuperar destino o reabrir modal dual
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    fetch(API_ROUTES.auth.me, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const me = json?.data;
        if (!me) return;
        const roles: string[] = (me.roles ?? [me.user?.role]).filter(Boolean);
        if (isDualLenderBorrower(roles)) {
          const saved = savedDashboardFor(roles);
          if (saved) {
            router.replace(saved);
          } else {
            setShowRoleModal(true);
          }
        } else if (roles[0] && HOME_BY_ROLE[roles[0]]) {
          router.replace(HOME_BY_ROLE[roles[0]]);
        }
      })
      .catch(() => {});
  }, [router]);

  const processSuccessfulLogin = async (data: any) => {
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);

    // POST /auth/login (y /login/2fa) solo trae `user.role` (rol de registro); los roles
    // activos de una cuenta dual vienen de GET /auth/me. Si /me falla, usamos lo del login.
    const me = await api<Me>(API_ROUTES.auth.me).catch(() => null);
    const roles: string[] = (me?.roles ?? data.roles ?? [data.user?.role]).filter(Boolean);
    if (isDualLenderBorrower(roles)) {
      const saved = savedDashboardFor(roles);
      if (saved) {
        router.push(saved);
        return;
      }
      setNeeds2FA(false);
      setShowRoleModal(true);
      return;
    }

    const target = HOME_BY_ROLE[roles[0]] ?? "/";
    sessionStorage.setItem(ACTIVE_DASHBOARD_KEY, target);
    router.push(target);
  };

  const handleSelectDashboard = (role: "LENDER" | "BORROWER") => {
    const target = HOME_BY_ROLE[role];
    sessionStorage.setItem(ACTIVE_DASHBOARD_KEY, target);
    setShowRoleModal(false);
    router.push(target);
  };

  const handleCancelRoleSelection = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");
      if (token && refreshToken) {
        await fetch(API_ROUTES.auth.logout, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch {
      // Ignoramos error de red y limpiamos sesion local igualmente
    } finally {
      setShowRoleModal(false);
      cerrarSesion();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs = validate({ email, password }, { email: [rules.required, rules.email], password: [rules.required] });
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setIsLoading(true);

    try {
      const response = await fetch(API_ROUTES.auth.login, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      await throwIfNotOk(response);
      const json = await response.json();

      if (json.data.requiresTwoFactor) {
        setNeeds2FA(true);
        setPendingToken(json.data.pendingToken);
      } else {
        await processSuccessfulLogin(json.data);
      }
    } catch (err) {
      setError(apiErrorMessage(siteT.apiErrors, err));
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs = validate({ code: totpCode }, { code: [rules.required, rules.code] });
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setIsLoading(true);

    try {
      const response = await fetch(API_ROUTES.auth.login2fa, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pendingToken, code: totpCode }),
      });
      await throwIfNotOk(response);
      const json = await response.json();

      await processSuccessfulLogin(json.data);
    } catch (err) {
      // pendingToken vencido (2 min): hay que volver a escribir la contraseña.
      setError(apiErrorMessage(siteT.apiErrors, err, { INVALID_2FA_CODE: t.error2FA, INVALID_TOKEN: siteT.forms.login.pendingExpired }));
    } finally {
      setIsLoading(false);
    }
  };

  const LABEL = "block text-[13px] font-medium text-ink-2 mb-1.5";
  const INPUT = "w-full rounded-md border border-rule-strong bg-bg px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-3 outline-none transition-all focus:border-accent focus:ring-[3px] focus:ring-accent/10";

  return (
    <div className="flex min-h-screen flex-col bg-surface-2">
      {/* Top Bar Simple */}
      <div className="flex items-center justify-between px-8 py-6">
        <div className="font-serif text-[22px] font-extrabold tracking-[-0.5px] text-accent">
          PayMy<span className="text-ink">Loan</span>.ai
        </div>
        <Link 
          href="/" 
          onClick={() => {
            // Solucion al bug: Eliminamos la bandera para forzar el WelcomeModal al regresar al home
            localStorage.removeItem("pml-welcome-seen");
          }}
          className="text-[14px] font-medium text-ink-2 transition-colors hover:text-ink"
        >
          &larr; {t.back}
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-[440px] rounded-xl border border-rule bg-surface p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] sm:p-12">
          
          <div className="mb-8 font-serif text-[24px] font-extrabold tracking-[-0.5px] text-accent">
            PayMy<span className="text-ink">Loan</span>.ai
          </div>

          <h1 className="mb-1.5 text-[22px] font-bold tracking-tight text-ink">
            {needs2FA ? t.twoFactorTitle : t.title}
          </h1>
          <p className="mb-8 text-[14px] text-ink-3">
            {needs2FA ? t.twoFactorDesc : t.subtitle}
          </p>

          {error && (
            <div className="mb-6 rounded-md border border-red-900/20 bg-red-50 p-3 text-[13px] font-medium text-red-600 dark:bg-red-900/10 dark:text-red-400">
              {error}
            </div>
          )}

          {!needs2FA ? (
            <form onSubmit={handleLogin} noValidate className="flex flex-col gap-5">
              
              {/* Selector de Rol para SSO */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSsoRole("lender")}
                  className={`rounded-lg border-[1.5px] p-2.5 text-[13px] font-semibold transition-all ${
                    ssoRole === "lender"
                      ? "border-accent bg-accent-soft/50 text-accent"
                      : "border-rule-strong bg-bg text-ink-2 hover:border-ink-3 hover:bg-surface-2"
                  }`}
                >
                  {siteT.prototype.modes.lender}
                </button>
                <button
                  type="button"
                  onClick={() => setSsoRole("borrower")}
                  className={`rounded-lg border-[1.5px] p-2.5 text-[13px] font-semibold transition-all ${
                    ssoRole === "borrower"
                      ? "border-accent bg-accent-soft/50 text-accent"
                      : "border-rule-strong bg-bg text-ink-2 hover:border-ink-3 hover:bg-surface-2"
                  }`}
                >
                  {siteT.prototype.modes.borrower}
                </button>
              </div>

              {/* Google SSO Falso (Visual) */}
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2.5 rounded-md border border-rule-strong bg-bg py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-surface-2"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-3 text-[13px] text-ink-3 before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
                o
              </div>

              <div>
                <label className={LABEL}>{t.emailLabel}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setFieldErrors((f) => ({ ...f, email: undefined })); }}
                  placeholder={t.emailPlaceholder}
                  className={`${INPUT} ${fieldErrors.email ? INPUT_ERROR_CLASS : ""}`}
                  aria-invalid={fieldErrors.email ? true : undefined}
                  aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                />
                <FieldError id="login-email-error" message={fieldMsg("email")} />
              </div>
              
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[13px] font-medium text-ink-2">{t.passwordLabel}</label>
                  <a href="#" className="text-[13px] font-medium text-accent hover:underline">
                    {t.forgot}
                  </a>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setFieldErrors((f) => ({ ...f, password: undefined })); }}
                  placeholder={t.passwordPlaceholder}
                  className={`${INPUT} ${fieldErrors.password ? INPUT_ERROR_CLASS : ""}`}
                  aria-invalid={fieldErrors.password ? true : undefined}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                />
                <FieldError id="login-password-error" message={fieldMsg("password")} />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-1 w-full rounded-md bg-accent py-3 text-[15px] font-semibold text-accent-ink transition-all hover:bg-blue-700 hover:shadow-[0_4px_12px_rgba(37,99,235,0.25)] disabled:opacity-50"
              >
                {isLoading ? t.processing : t.submit} &rarr;
              </button>

              <div className="mt-4 text-center text-[14px] text-ink-3">
                {siteT.preRegister?.alreadyAccount === "¿Ya tienes acceso?" ? "¿Aún no tienes cuenta?" : "Don't have an account yet?"}{" "}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="font-medium text-accent hover:underline"
                >
                  {siteT.preRegister?.submitBtn}
                </button>
              </div>
            </form>
          ) : (
            <form className="flex animate-in fade-in flex-col gap-5" onSubmit={handle2FASubmit} noValidate>
              <div>
                <label className={LABEL}>{t.twoFactorLabel}</label>
                <input
                  type="text"
                  value={totpCode}
                  onChange={(e) => { setTotpCode(e.target.value); setFieldErrors((f) => ({ ...f, code: undefined })); }}
                  placeholder={t.twoFactorPlaceholder}
                  className={`${INPUT} text-center font-mono tracking-widest ${fieldErrors.code ? INPUT_ERROR_CLASS : ""}`}
                  aria-invalid={fieldErrors.code ? true : undefined}
                  aria-describedby={fieldErrors.code ? "login-code-error" : undefined}
                  autoFocus
                />
                <FieldError id="login-code-error" message={fieldMsg("code")} />
              </div>

              <button
                type="submit"
                disabled={isLoading || !totpCode}
                className="mt-1 w-full rounded-md bg-accent py-3 text-[15px] font-semibold text-accent-ink transition-all hover:bg-blue-700 hover:shadow-[0_4px_12px_rgba(37,99,235,0.25)] disabled:opacity-50"
              >
                {isLoading ? t.twoFactorVerifying : t.twoFactorConfirm} &rarr;
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setNeeds2FA(false);
                  setTotpCode("");
                }}
                className="mt-2 text-[13px] font-medium text-ink-3 hover:text-ink"
              >
                {t.twoFactorCancel}
              </button>
            </form>
          )}

          <div className="mt-8 flex items-center justify-center gap-1.5 text-[12px] text-ink-3">
            <Lock size={12} className="opacity-60" />
            Secured by 256-bit SSL encryption
          </div>
        </div>
      </div>

      {/* MODAL DE REGISTRO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-[500px] max-h-[95vh] overflow-y-auto rounded-2xl">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#1a1a1a] text-white transition-colors hover:bg-red-500"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
            <PreRegisterForm />
          </div>
        </div>
      )}
    {/* MODAL SELECTOR DE DASHBOARD (USUARIOS DUALES) */}
      {showRoleModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[520px] rounded-2xl border border-rule bg-surface p-8 shadow-xl">
            <h2 className="mb-2 text-[22px] font-bold tracking-tight text-ink">
              {t.roleSelector.title}
            </h2>
            <p className="mb-6 text-[14px] text-ink-3">
              {t.roleSelector.subtitle}
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleSelectDashboard("LENDER")}
                className="group flex w-full items-center gap-4 rounded-xl border-2 border-rule bg-bg p-4 text-left transition-all hover:border-accent hover:bg-accent-soft/40"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <Landmark size={22} />
                </div>
                <div className="flex-1">
                  <div className="text-[16px] font-bold text-ink">
                    {t.roleSelector.lenderTitle}
                  </div>
                  <div className="text-[13px] text-ink-2">
                    {t.roleSelector.lenderDesc}
                  </div>
                </div>
                <span className="text-lg text-accent transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectDashboard("BORROWER")}
                className="group flex w-full items-center gap-4 rounded-xl border-2 border-rule bg-bg p-4 text-left transition-all hover:border-accent hover:bg-accent-soft/40"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <Building2 size={22} />
                </div>
                <div className="flex-1">
                  <div className="text-[16px] font-bold text-ink">
                    {t.roleSelector.borrowerTitle}
                  </div>
                  <div className="text-[13px] text-ink-2">
                    {t.roleSelector.borrowerDesc}
                  </div>
                </div>
                <span className="text-lg text-accent transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </button>
            </div>

            <p className="mt-5 text-center text-[12px] text-ink-3">
              {t.roleSelector.switchHint}
            </p>

            <div className="mt-5 border-t border-rule pt-4 text-center">
              <button
                type="button"
                onClick={handleCancelRoleSelection}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-3 transition-colors hover:text-crit"
              >
                <LogOut size={14} />
                {t.roleSelector.logout}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <SiteShell isMinimal={true}>
      <LoginContent />
    </SiteShell>
  );
}