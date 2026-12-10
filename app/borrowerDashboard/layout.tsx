"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronRight, CircleHelp, LifeBuoy, Plus, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import LogoutButton from "@/app/components/ambos/LogoutButton";
import DashboardSwitcher from "@/app/components/ambos/DashboardSwitcher";
import LangToggle from "@/app/components/ambos/LangToggle";
import ThemeToggle from "@/app/components/ambos/ThemeToggle";
import TwoFactorGate from "@/app/components/borrower/TwoFactorGate";
import { useUnreadMessages } from "@/app/lib/useUnreadMessages";
import { useUnreadNotifications } from "@/app/lib/useUnreadNotifications";
import { api, toList } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import type { LoanRequest, SubscriptionView } from "@/app/types/api";

// Menu lateral: en telefono (< md) es un cajon fuera de pantalla con una pestana en el borde.
const PHONE_QUERY = "(min-width: 48rem)"; // = breakpoint md de Tailwind; fuera de el, modo telefono
const EDGE_PX = 24; // franja del borde izquierdo donde empieza el gesto de abrir
const SWIPE_PX = 50; // desplazamiento horizontal minimo para contar como deslizar

function subscribePhone(cb: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function useIsPhone() {
  return useSyncExternalStore(
    subscribePhone,
    () => !window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}

export default function BorrowerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell isMinimal={true}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SiteShell>
  );
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, t } = useSite();
  const bs = t.borrowerSidebar;
  const unreadMessages = useUnreadMessages("borrower");
  const unreadNotifications = useUnreadNotifications();
  const isEs = lang === "es";

  // Tratos abiertos = solicitudes PUBLISHED (esperando ofertas). Se recarga al navegar.
  const [openDeals, setOpenDeals] = useState(0);
  useEffect(() => {
    api(API_ROUTES.borrowers.meLoanRequests)
      .then((d) => setOpenDeals(toList<LoanRequest>(d).filter((r) => r.status === "PUBLISHED").length))
      .catch(() => {});
  }, [pathname]);

  // Suscripcion: aviso de trial / vencida con enlace a /billing.
  const [sub, setSub] = useState<SubscriptionView | null>(null);
  useEffect(() => {
    api<SubscriptionView>(API_ROUTES.subscription.me).then(setSub).catch(() => {});
  }, [pathname]);
  const subBanner = !sub ? null
    : !sub.hasAccess ? (isEs ? "Tu suscripción venció: solo puedes pagar tus deudas actuales. Suscríbete para pedir nuevos tratos." : "Your subscription expired: you can only pay your existing loans. Subscribe to request new deals.")
    : sub.status === "TRIALING" ? (isEs ? `Te quedan ${sub.daysLeftInTrial} días de prueba gratuita.` : `${sub.daysLeftInTrial} days left in your free trial.`)
    : null;

  const sb = {
    subscription: isEs ? "Suscripción" : "Subscription",
    dashboard: "Dashboard",
    deals: isEs ? "Tratos" : "Deals",
    contracts: isEs ? "Contratos" : "Contracts",
    notifications: isEs ? "Notificaciones" : "Notifications",
    messages: isEs ? "Mensajes" : "Messages",
    contacts: isEs ? "Contactos" : "Contacts",
    payments: isEs ? "Pagos" : "Payments",
    documents: isEs ? "Documentos" : "Documents",
    affiliates: isEs ? "Afiliados" : "Affiliates",
    entities: isEs ? "Entidades" : "Entities",
    settings: isEs ? "Configuracion" : "Settings",
    postDeal: isEs ? "+ Analizar y Publicar" : "+ Analyze & Post a Deal",
    inviteLender: isEs ? "Invita a tu Prestamista" : "Invite your Lender",
    support: isEs ? "Soporte" : "Support",
    faqHelp: isEs ? "Preguntas Frecuentes" : "Faq/Help",
  };

  // --- Cajon del menu en telefono -------------------------------------------
  // "Abierto" se guarda atado a la ruta: al navegar (enlace, atras/adelante) se cierra solo.
  const isPhone = useIsPhone();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = isPhone && openFor === pathname;
  const openDrawer = useCallback(() => setOpenFor(pathname), [pathname]);
  const closeDrawer = useCallback(() => setOpenFor(null), []);
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Foco: al abrir entra al cajon; al cerrar vuelve a la pestana.
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
    else if (wasOpen.current) tabRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  // Bloquea el scroll del body mientras esta abierto.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // En telefono el borde izquierdo es zona de gesto del menu: evita que Chrome lo tome como "atras".
  useEffect(() => {
    if (!isPhone) return;
    const root = document.documentElement;
    const prev = root.style.overscrollBehaviorX;
    root.style.overscrollBehaviorX = "none";
    return () => { root.style.overscrollBehaviorX = prev; };
  }, [isPhone]);

  // Esc cierra.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeDrawer]);

  // Gestos: deslizar a la derecha desde el borde abre; deslizar a la izquierda cierra.
  useEffect(() => {
    if (!isPhone) return;
    let sx = 0, sy = 0, tracking = false;
    const start = (e: TouchEvent) => {
      const p = e.touches[0];
      sx = p.clientX; sy = p.clientY;
      tracking = e.touches.length === 1 && (open || p.clientX <= EDGE_PX);
    };
    const end = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const p = e.changedTouches[0];
      const dx = p.clientX - sx, dy = p.clientY - sy;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (!open && dx > 0) openDrawer();
      else if (open && dx < 0) closeDrawer();
    };
    const cancel = () => { tracking = false; };
    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchend", end, { passive: true });
    document.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", cancel);
    };
  }, [isPhone, open, openDrawer, closeDrawer]);

  // Etiqueta de cada enlace: visible en telefono (cajon) y escritorio; en tableta (riel de iconos)
  // queda solo para lectores de pantalla, ademas del title.
  const lbl = "md:max-lg:sr-only";
  const badge = "ml-auto rounded-[10px] bg-accent px-[7px] py-[1px] text-[10px] font-[700] text-accent-ink md:max-lg:absolute md:max-lg:right-[6px] md:max-lg:top-[4px] md:max-lg:ml-0 md:max-lg:px-[5px] md:max-lg:text-[9px] md:max-lg:leading-[14px]";

  const navItemBase = "flex items-center gap-[10px] px-[18px] py-[10px] max-md:py-[13px] md:max-lg:justify-center md:max-lg:px-0 md:max-lg:py-[13px] text-[13px] font-[500] text-ink-2 cursor-pointer relative no-underline hover:bg-surface-2 hover:text-ink transition-all w-full text-left";
  const navItemActive = "text-accent bg-accent-soft font-[700] before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-accent before:rounded-r-[2px]";

  return (
    <div className="flex flex-col min-h-screen bg-bg font-sans text-ink">
      {/* NAVBAR */}
      <nav inert={open} className="sticky top-0 z-50 flex h-[52px] items-center justify-between border-b border-rule bg-surface px-3 sm:px-5 lg:px-[28px]">
        <Link href="/" className="shrink-0 text-[16px] font-[800] tracking-[-0.3px] text-accent no-underline">
          PayMy<span className="text-ink">Loan</span>.ai
        </Link>
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-[16px]">
          {/* En telefono (< sm) el selector de panel vive dentro del cajon del menu */}
          <div className="hidden sm:block"><DashboardSwitcher /></div>
          <LangToggle className="h-[30px] rounded-[4px] px-2 text-[11px] font-[700] text-ink-3 hover:bg-surface-2 hover:text-ink transition-colors" />
          <ThemeToggle className="h-[30px] w-[30px] rounded-[4px] text-ink-3 hover:bg-surface-2 hover:text-ink transition-colors" iconSize={15} />
          
          {/* Mensajes */}
          <Link href="/borrowerDashboard/messages" aria-label={sb.messages} title={sb.messages} className="relative cursor-pointer flex items-center justify-center max-sm:h-[30px] max-sm:w-[30px] hover:text-ink transition-colors text-ink-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            {unreadMessages > 0 && <div className="absolute -right-[2px] -top-[2px] h-[8px] w-[8px] rounded-full border-2 border-surface bg-accent"></div>}
          </Link>

          {/* Notificaciones */}
          <Link href="/borrowerDashboard/notifications" aria-label={sb.notifications} title={sb.notifications} className="relative cursor-pointer flex items-center justify-center max-sm:h-[30px] max-sm:w-[30px] hover:text-ink transition-colors text-ink-2">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 2a6 6 0 00-6 6v3l-1.5 2h15L16 11V8a6 6 0 00-6-6z" stroke="currentColor" strokeWidth="1.4"/><path d="M8 16a2 2 0 004 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
            {unreadNotifications > 0 && <div className="absolute -right-[2px] -top-[2px] h-[8px] w-[8px] rounded-full border-2 border-surface bg-accent"></div>}
          </Link>

          <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-brand-dark text-[12px] font-[700] text-white cursor-pointer select-none">
            MJ
          </div>
          <LogoutButton className="h-[30px] rounded-[4px] px-2 text-[11px] font-[700] text-ink-3 hover:bg-surface-2 hover:text-crit transition-colors" iconSize={15} />
        </div>
      </nav>

      {/* LAYOUT PRINCIPAL */}
      <div className="flex flex-1">
        {/* SIDEBAR */}
        {/* Pestana del borde (solo telefono): abre el cajon */}
        <button
          ref={tabRef}
          type="button"
          aria-expanded={open}
          aria-controls="borrower-sidebar"
          aria-label={bs.openAria}
          title={bs.tabLabel}
          tabIndex={open ? -1 : 0}
          onClick={openDrawer}
          className={`fixed left-0 top-1/2 z-40 flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-[8px] border border-l-0 border-rule bg-surface text-ink-3 shadow-sm transition-opacity hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent md:hidden max-md:motion-reduce:transition-none ${open ? "pointer-events-none opacity-0" : ""}`}
        >
          <ChevronRight size={16} aria-hidden />
        </button>

        {/* Fondo oscuro del cajon (solo telefono) */}
        {open && <div aria-hidden onClick={closeDrawer} className="fixed inset-0 z-[60] bg-black/40 md:hidden" />}

        {/* SIDEBAR: cajon en telefono, riel de iconos en tableta, completo en escritorio */}
        <nav
          id="borrower-sidebar"
          aria-label={bs.navAria}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeDrawer(); }}
          className={`flex flex-col overflow-y-auto border-r border-rule bg-surface py-[16px] max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[70] max-md:w-[280px] max-md:max-w-[85vw] max-md:overscroll-contain max-md:shadow-xl max-md:duration-200 max-md:ease-out max-md:motion-reduce:transition-none md:sticky md:top-[52px] md:h-[calc(100vh-52px)] md:w-16 md:shrink-0 lg:w-[200px] ${open ? "max-md:visible max-md:translate-x-0 max-md:transition-transform" : "max-md:invisible max-md:-translate-x-full max-md:transition-[transform,visibility]"}`}
        >
          {/* Cabecera del cajon (solo telefono) */}
          <div className="mb-2 flex flex-col gap-3 border-b border-rule px-[18px] pb-3 md:hidden">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-[700] text-ink">{bs.drawerTitle}</span>
              <button
                ref={closeRef}
                type="button"
                aria-label={bs.closeAria}
                title={bs.closeAria}
                onClick={closeDrawer}
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-3 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="sm:hidden empty:hidden"><DashboardSwitcher /></div>
          </div>
          <Link title={sb.dashboard} href="/borrowerDashboard" className={`${navItemBase} ${pathname === "/borrowerDashboard" ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname === "/borrowerDashboard" ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="10" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="2" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="10" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/></svg>
            <span className={lbl}>{sb.dashboard}</span>
          </Link>
          <Link title={sb.deals} href="/borrowerDashboard/deals" className={`${navItemBase} ${pathname.includes("/deals") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/deals") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M2 7h14" stroke="currentColor" strokeWidth="1.4"/><path d="M6 1v4M12 1v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
            <span className={lbl}>{sb.deals}</span>
            {openDeals > 0 && <span className={badge}>{openDeals}</span>}
          </Link>
          <Link title={sb.contracts} href="/borrowerDashboard/contracts" className={`${navItemBase} ${pathname.includes("/contracts") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/contracts") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
            <span className={lbl}>{sb.contracts}</span>
          </Link>
          <Link title={sb.notifications} href="/borrowerDashboard/notifications" className={`${navItemBase} ${pathname.includes("/notifications") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/notifications") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 20 20" fill="none"><path d="M10 2a6 6 0 00-6 6v3l-1.5 2h15L16 11V8a6 6 0 00-6-6z" stroke="currentColor" strokeWidth="1.4"/><path d="M8 16a2 2 0 004 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
            <span className={lbl}>{sb.notifications}</span>
            {unreadNotifications > 0 && <span className={badge}>{unreadNotifications}</span>}
          </Link>
          <Link title={sb.messages} href="/borrowerDashboard/messages" className={`${navItemBase} ${pathname.includes("/messages") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/messages") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><path d="M3 4h12a1 1 0 011 1v7a1 1 0 01-1 1H5l-3 2V5a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>
            <span className={lbl}>{sb.messages}</span>
            {unreadMessages > 0 && <span className={badge}>{unreadMessages}</span>}
          </Link>
          <Link title={sb.contacts} href="/borrowerDashboard/contacts" className={`${navItemBase} ${pathname.includes("/contacts") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/contacts") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.4"/><path d="M3 15a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4" stroke="currentColor" strokeWidth="1.4"/></svg>
            <span className={lbl}>{sb.contacts}</span>
          </Link>

          <Link title={sb.payments} href="/borrowerDashboard/payments" className={`${navItemBase} ${pathname.includes("/payments") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/payments") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M2 8h14" stroke="currentColor" strokeWidth="1.4"/><circle cx="6" cy="12" r="1" fill="currentColor"/></svg>
            <span className={lbl}>{sb.payments}</span>
          </Link>
          <Link title={sb.documents} href="/borrowerDashboard/documents" className={`${navItemBase} ${pathname.includes("/documents") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/documents") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M2 8h14" stroke="currentColor" strokeWidth="1.4"/><circle cx="6" cy="12" r="1" fill="currentColor"/></svg>
            <span className={lbl}>{sb.documents}</span>
          </Link>

          <Link title={sb.subscription} href="/billing" className={navItemBase}>
            <svg className="w-[18px] h-[18px] shrink-0 opacity-50" viewBox="0 0 18 18" fill="none"><rect x="2" y="4" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M2 8h14" stroke="currentColor" strokeWidth="1.4"/></svg>
            <span className={lbl}>{sb.subscription}</span>
          </Link>

          <Link title={sb.settings} href="/borrowerDashboard/settings" className={`${navItemBase} ${pathname.includes("/settings") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/settings") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            <span className={lbl}>{sb.settings}</span>
          </Link>
          
          <Link href="/borrowerDashboard/invite-flow" title={sb.inviteLender} className="mx-[14px] mt-[16px] block rounded-[7px] md:max-lg:mx-auto md:max-lg:flex md:max-lg:shrink-0 md:max-lg:h-11 md:max-lg:w-11 md:max-lg:items-center md:max-lg:justify-center md:max-lg:p-0 border-[1.5px] border-accent bg-accent-soft p-[10px] text-center font-sans text-[13px] font-[700] text-accent no-underline transition-colors hover:bg-accent hover:text-white">
            <UserPlus size={18} aria-hidden className="hidden md:max-lg:block" />
            <span className={lbl}>{sb.inviteLender}</span>
          </Link>

          <Link href="/borrowerDashboard/submit-deal" title={sb.postDeal} className="mx-[14px] mt-[12px] block rounded-[7px] md:max-lg:mx-auto md:max-lg:flex md:max-lg:shrink-0 md:max-lg:h-11 md:max-lg:w-11 md:max-lg:items-center md:max-lg:justify-center md:max-lg:p-0 bg-accent p-[10px] text-center font-sans text-[13px] font-[700] text-accent-ink no-underline transition-colors hover:bg-blue-700">
            <Plus size={20} aria-hidden className="hidden md:max-lg:block" />
            <span className={lbl}>{sb.postDeal}</span>
          </Link>
          
          <Link title={sb.affiliates} href="/borrowerDashboard/affiliates" className={`${navItemBase} mt-4 ${pathname.includes("/affiliates") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/affiliates") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            <span className={lbl}>{sb.affiliates}</span>
          </Link>
          <Link title={sb.entities} href="/borrowerDashboard/entities" className={`${navItemBase} ${pathname.includes("/entities") ? navItemActive : ""}`}>
            <svg className={`w-[18px] h-[18px] shrink-0 ${pathname.includes("/entities") ? "opacity-100" : "opacity-50"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
            <span className={lbl}>{sb.entities}</span>
          </Link>

          {/* Enlaces inferiores empujados hacia abajo con mt-auto */}
          <div className="mt-auto flex flex-col gap-1 pt-8 pb-4">
            <Link href="/borrowerDashboard/support" title={sb.support} className={`${navItemBase} ${pathname.includes("/support") ? navItemActive : ""}`}>
              <LifeBuoy size={18} aria-hidden className={`hidden shrink-0 md:max-lg:block ${pathname.includes("/support") ? "opacity-100" : "opacity-50"}`} />
              <span className={lbl}>{sb.support}</span>
            </Link>
            <Link href="/borrowerDashboard/faq" title={sb.faqHelp} className={`${navItemBase} ${pathname.includes("/faq") ? navItemActive : ""}`}>
              <CircleHelp size={18} aria-hidden className={`hidden shrink-0 md:max-lg:block ${pathname.includes("/faq") ? "opacity-100" : "opacity-50"}`} />
              <span className={lbl}>{sb.faqHelp}</span>
            </Link>
          </div>
        </nav>

        {/* MAIN CONTENT */}
        <div inert={open} className="flex-1 p-[28px_32px] max-md:py-5 max-md:pl-7 max-md:pr-4 max-lg:min-w-0">
          {subBanner && pathname !== "/billing" && (
            <div className={`mb-5 flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-[13px] ${sub?.hasAccess ? "border-rule bg-surface-2 text-ink-2" : "border-crit text-crit"}`}>
              <span>{subBanner}</span>
              <Link href="/billing" className="shrink-0 font-[700] text-accent no-underline">{isEs ? "Activar suscripción" : "Activate subscription"}</Link>
            </div>
          )}
          <TwoFactorGate>{children}</TwoFactorGate>
        </div>
      </div>
    </div>
  );
}