"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api, apiFetch, cerrarSesion } from "@/app/lib/apiFetch";
import { ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE, isDualLenderBorrower, roleForPath, savedDashboardFor } from "@/app/lib/roles";
import en from "@/content/en";
import type { Copy, Lang } from "@/content/copy";
import {
  escribir,
  esquemaOscuroDelSistema,
  leer,
  suscribir,
  suscribirEsquemaOscuro,
} from "@/app/lib/preferencias";

import SiteFooter from "./SiteFooter";
import DashboardHeader from "./DashboardHeader";
import PmlFooter from "./PmlFooter";
import LandingHeader from "../landing/LandingHeader";
import WelcomeModal from "../landing/WelcomeModal";
import LenderLandingView from "../landing/LenderLandingView";
import BorrowerLandingView from "../landing/BorrowerLandingView";
import PmlHero from "../landing/PmlHero";
import WhoItHelps from "../landing/WhoItHelps";
import BeforeAfter from "../landing/BeforeAfter";
import FeaturesGrid from "../landing/FeaturesGrid";
import SoundFamiliar from "../landing/SoundFamiliar";
import DashboardSplit from "../landing/DashboardSplit";
import LiveActivity from "../landing/LiveActivity";
import ProfilesDirectory from "../landing/ProfilesDirectory";
import Marketplace from "../landing/Marketplace";
import PmlCta from "../landing/PmlCta";
import WhyPml from "../landing/WhyPml";
import { Toaster } from "../ambos/Toast";
import { setLiveCopy } from "@/app/lib/liveCopy";
import { feeTokens } from "@/app/config/fees";

type Theme = "light" | "dark";
type AppMode = "general" | "lender" | "borrower" | "why-pml";

const CLAVE_TEMA = "pml-theme";
const CLAVE_IDIOMA = "pml-lang";

type SiteContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Copy;
  resolvedTheme: Theme;
  toggleTheme: () => void;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  lastAppMode: "lender" | "borrower" |"why-pml"| null;
  activeTab: number;
  setActiveTab: (tab: number) => void;
  userRoles: string[];
  isDualRole: boolean;
  // Vuelve a leer los roles activos de /auth/me (p. ej. tras become-borrower/lender).
  refreshRoles: () => Promise<string[]>;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite debe usarse dentro de <SiteShell>");
  return ctx;
}

const leerTema = () => leer(CLAVE_TEMA);
const leerIdioma = () => leer(CLAVE_IDIOMA);
const sinValor = () => null;
const sinEsquemaOscuro = () => false;

export default function SiteShell({
  children,
  isDashboard = false,
  isMinimal = false,
}: {
  children?: ReactNode;
  isDashboard?: boolean;
  isMinimal?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  // Hay paginas con <SiteShell> dentro del <SiteShell> del layout: solo el de afuera pinta los avisos.
  const isNested = useContext(SiteContext) !== null;

  const temaGuardado = useSyncExternalStore(suscribir, leerTema, sinValor);
  const idiomaGuardado = useSyncExternalStore(suscribir, leerIdioma, sinValor);

  const lang: Lang = idiomaGuardado === "es" ? "es" : "en";
  const temaElegido: Theme | null =
    temaGuardado === "dark" || temaGuardado === "light" ? temaGuardado : null;

  const resolvedTheme: Theme = temaElegido ?? "light";

  const [appMode, setAppMode] = useState<AppMode>("general");
  const [lastAppMode, setLastAppMode] = useState<"lender" | "borrower" |"why-pml"| null>(null);
  const [activeTab, setActiveTab] = useState<number>(0);
  // "en" va en el bundle inicial; "es" se descarga solo si se usa.
  const [es, setEs] = useState<Copy | null>(null);
  // Precio mensual: lo manda el back (SUBSCRIPTION_PRICE_CENTS) y reemplaza "{subPrice}" en content/.
  // Igual para la tarifa única de verificación: "{verifyFee}".
  const [subPrice, setSubPrice] = useState("…");
  const [verifyFee, setVerifyFee] = useState("…");
  useEffect(() => {
    fetch(API_ROUTES.subscription.price)
      .then((r) => r.json())
      .then(({ data }) => {
        const fmt = (cents: number) => {
          const usd = cents / 100;
          return new Intl.NumberFormat("en", { style: "currency", currency: data.currency, minimumFractionDigits: Number.isInteger(usd) ? 0 : 2 }).format(usd);
        };
        setSubPrice(fmt(data.priceCents));
        setVerifyFee(fmt(data.verificationFeeCents));
      })
      .catch(() => setVerifyFee(feeTokens.reportFeeFallback));
  }, []);
  const [isVerifying, setIsVerifying] = useState<boolean>(true);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const refreshRoles = useCallback(async () => {
    const me = await api<{ roles?: string[]; user?: { role?: string } }>(API_ROUTES.auth.me);
    const roles = (me?.roles ?? [me?.user?.role]).filter((r): r is string => Boolean(r));
    setUserRoles(roles);
    return roles;
  }, []);

  const handleSetAppMode = (mode: AppMode) => {
    if (appMode !== "general" && mode === "general") {
      setLastAppMode(appMode);
    }
    setAppMode(mode);
  };

  const setLang = (valor: Lang) => escribir(CLAVE_IDIOMA, valor);
  const toggleTheme = () =>
    escribir(CLAVE_TEMA, resolvedTheme === "dark" ? "light" : "dark");

  useEffect(() => {
    if (lang === "es") import("@/content/es").then((m) => setEs(m.default));
  }, [lang]);

  const base: Copy = lang === "es" && es ? es : en;
  const t = useMemo<Copy>(() => {
    const replacements: Record<string, string> = {
      "{subPrice}": subPrice,
      "{verifyFee}": verifyFee,
      "{extFeePercent}": feeTokens.extFeePercent,
      "{platformFee}": feeTokens.platformFee,
      "{starterMonthly}": feeTokens.starterMonthly,
      "{perLoanMonthly}": feeTokens.perLoanMonthly,
      "{drawFee}": feeTokens.drawFee,
    };
    let raw = JSON.stringify(base);
    for (const [token, value] of Object.entries(replacements)) raw = raw.replaceAll(token, value);
    return JSON.parse(raw) as Copy;
  }, [base, subPrice, verifyFee]);
  // Diccionario vigente para mensajes que se arman en efectos/callbacks (ver app/lib/liveCopy.ts).
  setLiveCopy(t);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    // Si la ruta cambia o el shell se desmonta (p. ej. al cambiar de panel) antes de
    // que responda /auth/me, esa respuesta vieja ya no debe redirigir ni pisar el panel activo.
    let cancelado = false;
    const checkAuth = async () => {
      // Rutas que requieren que el usuario este autenticado
      const protectedRoutes = [
        "/lenderDashboard",
        "/borrowerDashboard",
        "/adminDashboard",
        "/bookkeeperDashboard",
        "/marketplace",
        "/contracts",
        "/settings",
        "/profile",
        "/apply"
      ];

      const isProtected = protectedRoutes.some(route => pathname?.startsWith(route));

      if (isProtected) {
        const token = localStorage.getItem("accessToken");
        if (!token) {
          router.push("/login");
          return;
        }

        try {
          const res = await apiFetch(API_ROUTES.auth.me);
          if (cancelado) return;

          if (!res.ok) {
            cerrarSesion();
            return;
          }
          // Cada rol, su dashboard. `roles` puede traer LENDER y BORROWER a la vez.
          const me = (await res.json())?.data;
          if (cancelado) return;
          const roles: string[] = (me?.roles ?? [me?.user?.role]).filter(Boolean);
          setUserRoles(roles);
          const required = roleForPath(pathname);
          if (required && !roles.includes(required)) {
            router.replace(savedDashboardFor(roles) ?? HOME_BY_ROLE[roles[0]] ?? "/");
            return;
          }
          if (required && HOME_BY_ROLE[required]) {
            sessionStorage.setItem(ACTIVE_DASHBOARD_KEY, HOME_BY_ROLE[required]);
          }
          setIsVerifying(false);
        } catch (err) {
          if (cancelado) return;
          console.error("Auth check error:", err);
          router.push("/login");
        }
      } else {
        setIsVerifying(false);
      }
    };

    checkAuth();
    return () => {
      cancelado = true;
    };
  }, [pathname, router]);

  // Pantalla de carga para evitar destellos de informacion protegida
  if (isVerifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <p className="text-sm font-semibold text-ink-3">
          {t.loginPage.processing || "Procesando..."}
        </p>
      </div>
    );
  }

  const isDualRole = isDualLenderBorrower(userRoles);

  return (
    <SiteContext.Provider
      value={{
        lang,
        setLang,
        t,
        resolvedTheme,
        toggleTheme,
        appMode,
        setAppMode: handleSetAppMode,
        lastAppMode,
        activeTab,
        setActiveTab,
        userRoles,
        isDualRole,
        refreshRoles,
      }}
    >
      {!isMinimal && (isDashboard ? <DashboardHeader /> : <LandingHeader />)}
      <main id="contenido" className={isDashboard ? "dashboard-wrapper" : ""}>
        {!isMinimal && !isDashboard && <WelcomeModal />}
        {children ?? (
          <>
            <PmlHero />
            <WhoItHelps />
            <BeforeAfter />
            <SoundFamiliar />
            <FeaturesGrid />
            <DashboardSplit />
            <LiveActivity />
            <ProfilesDirectory />
            <Marketplace />
            <PmlCta />
          </>
        )}
      </main>
      {!isMinimal && (children ? <SiteFooter /> : <PmlFooter />)}
      {!isNested && <Toaster />}
    </SiteContext.Provider>
  );
}