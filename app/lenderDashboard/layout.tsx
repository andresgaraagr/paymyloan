"use client";
import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import LogoutButton from "@/app/components/ambos/LogoutButton";
import DashboardSwitcher from "@/app/components/ambos/DashboardSwitcher";
import LangToggle from "@/app/components/ambos/LangToggle";
import ThemeToggle from "@/app/components/ambos/ThemeToggle";
import { useUnreadMessages } from "@/app/lib/useUnreadMessages";
import { useUnreadNotifications } from "@/app/lib/useUnreadNotifications";
import { Building2, CreditCard, FolderOpen, Handshake, LayoutDashboard, LifeBuoy, CircleHelp, Settings, Share2, Users, UserPlus, ChevronRight, X } from "lucide-react";

// Menu lateral en telefono (< md): cajon fuera de pantalla con una pestana en el borde.
// Mismo patron que el menu del borrower (feat-borrower-sidebar).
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

export default function LenderDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  /* En /verify omitimos la barra lateral pero mantenemos SiteShell para proteger la ruta */
  if (pathname.includes("/verify")) {
    return <SiteShell isMinimal={true}>{children}</SiteShell>;
  }

  return (
    <SiteShell isMinimal={true}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SiteShell>
  );
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useSite();
  const unreadMsgs = useUnreadMessages("lender");
  const unreadNotifs = useUnreadNotifications();
  const sb = t.dashboardLender.mimic.sidebar;

  const [browseCount, setBrowseCount] = useState(0);
  // Inicializamos en true para evitar que el banner parpadee antes de que responda la API
  const [isVerified, setIsVerified] = useState(true);
  const [userInitials, setUserInitials] = useState("?");

  useEffect(() => {
    async function fetchLayoutData() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        if (!token) return;
        
        const headers = { Authorization: `Bearer ${token}` };
        const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

        // 1. Tratos y Ofertas
        fetch(`${BASE_URL}/api/marketplace/loan-requests`, { headers })
          .then(res => res.json())
          .then(json => {
            if (json.success && json.data) {
              setBrowseCount(json.data.total || json.data.items?.length || 0);
            }
          })
          .catch(console.error);

        // 2. Verificacion de entidad
        const meRes = await fetch(`${BASE_URL}/api/lenders/me`, { headers });
        const meJson = await meRes.json();
        
        if (meJson.success && meJson.data?.user?.name) {
          const nameParts = meJson.data.user.name.trim().split(" ");
          const initials = nameParts.length > 1 
            ? nameParts[0][0] + nameParts[nameParts.length - 1][0] 
            : nameParts[0].substring(0, 2);
          setUserInitials(initials.toUpperCase());
        }

        if (meJson.success && meJson.data?.lenderCompanies?.length > 0) {
          const companyId = meJson.data.lenderCompanies[0].id;
          const verifRes = await fetch(`${BASE_URL}/api/lenders/me/companies/${companyId}/verification`, { headers });
          const verifJson = await verifRes.json();
          if (verifJson.success && verifJson.data) {
            setIsVerified(verifJson.data.status === "APPROVED");
          } else {
            setIsVerified(false);
          }
        } else {
          setIsVerified(false);
        }
      } catch (err) {
        console.error("Error obteniendo datos del layout", err);
      }
    }
    fetchLayoutData();
  }, []);
  // "Deals" queda activo en las tres etapas: bandeja de tratos, ofertas enviadas y prestamos activos.
  const dealsActive = ["/lenderDashboard/browse-deals", "/lenderDashboard/offers-sent", "/lenderDashboard/active-loans"].some(
    (route) => pathname === route || pathname.startsWith(route + "/"),
  );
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
      const pt = e.touches[0];
      sx = pt.clientX; sy = pt.clientY;
      tracking = e.touches.length === 1 && (open || pt.clientX <= EDGE_PX);
    };
    const end = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const pt = e.changedTouches[0];
      const dx = pt.clientX - sx, dy = pt.clientY - sy;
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

  const navItemBase = "flex items-center gap-2 sm:gap-[10px] px-4 sm:px-[20px] py-2.5 sm:py-[10px] max-md:py-[13px] md:max-lg:justify-center md:max-lg:gap-0 md:max-lg:px-0 md:max-lg:py-[13px] text-[13px] sm:text-[14px] font-[500] text-[#425466] cursor-pointer relative no-underline hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors w-full text-left";
  const navItemActive = "text-[#635bff] bg-[#f0efff] font-[600] before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-[#635bff] before:rounded-r-[2px]";

  return (
    <div className="flex flex-col min-h-screen bg-[#f6f9fc] font-sans text-[#0a2540]">
      {/* NAVBAR */}
      <nav inert={open} className="sticky top-0 z-50 flex h-14 sm:h-[60px] items-center justify-between border-b border-[#e6ebf1] bg-white px-4 sm:px-6 lg:px-[32px]">
        <Link href="/" className="text-[16px] sm:text-[18px] font-[800] tracking-[-0.3px] text-[#635bff] no-underline">
          PayMy<span className="text-[#0a2540]">Loan</span>.ai
        </Link>
        <div className="flex items-center gap-2 sm:gap-[16px]">
          {/* En telefono (< sm) el selector de panel vive dentro del cajon del menu */}
          <div className="hidden sm:block"><DashboardSwitcher /></div>
          <LangToggle className="h-[30px] sm:h-[34px] rounded-[4px] px-2 sm:px-3 text-[11px] sm:text-[12px] font-[700] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors" />
          <ThemeToggle className="h-[30px] sm:h-[34px] w-[30px] sm:w-[34px] rounded-[4px] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors" iconSize={16} />
          <LogoutButton className="hidden sm:flex h-[34px] rounded-[4px] px-3 text-[12px] font-[700] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#c62626] transition-colors" iconSize={16} />
          
          <Link href="/lenderDashboard/messages" aria-label={sb.messages} title={sb.messages} className="relative cursor-pointer ml-1 sm:ml-3 block hover:text-[#0a2540] transition-colors text-[#425466]">
            <svg width="20" height="20" className="sm:w-[22px] sm:h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            {unreadMsgs > 0 && (
              <div className="absolute -right-[6px] -top-[6px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-[#635bff] text-[9px] font-bold text-white">
                {unreadMsgs}
              </div>
            )}
          </Link>
          <Link href="/lenderDashboard/notifications" aria-label={sb.notifications} title={sb.notifications} className="relative cursor-pointer ml-3 sm:ml-4 block">
            <svg width="20" height="20" className="sm:w-[22px] sm:h-[22px]" viewBox="0 0 20 20" fill="none"><path d="M10 2a6 6 0 00-6 6v3l-1.5 2h15L16 11V8a6 6 0 00-6-6z" stroke="#425466" strokeWidth="1.4"/><path d="M8 16a2 2 0 004 0" stroke="#425466" strokeWidth="1.4" strokeLinecap="round"/></svg>
            {unreadNotifs > 0 && (
              <div className="absolute -right-[6px] -top-[6px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-[#635bff] text-[9px] font-bold text-white">
                {unreadNotifs}
              </div>
            )}
          </Link>

          <div className="flex h-[30px] w-[30px] sm:h-[34px] sm:w-[34px] items-center justify-center rounded-full bg-[#635bff] text-[12px] sm:text-[13px] font-[700] text-white ml-1 sm:ml-0">
            {userInitials}
          </div>
        </div>
      </nav>

      {/* LAYOUT PRINCIPAL */}
      <div className="flex flex-1 md:flex-row">
        {/* Pestana del borde (solo telefono): abre el cajon */}
        <button
          ref={tabRef}
          type="button"
          aria-expanded={open}
          aria-controls="lender-sidebar"
          aria-label={sb.openAria}
          title={sb.tabLabel}
          tabIndex={open ? -1 : 0}
          onClick={openDrawer}
          className={`fixed left-0 top-1/2 z-40 flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-[8px] border border-l-0 border-[#e6ebf1] bg-white text-[#8898aa] shadow-sm transition-opacity hover:bg-[#f6f9fc] hover:text-[#0a2540] focus-visible:outline-2 focus-visible:outline-[#635bff] md:hidden max-md:motion-reduce:transition-none ${open ? "pointer-events-none opacity-0" : ""}`}
        >
          <ChevronRight size={16} aria-hidden />
        </button>

        {/* Fondo oscuro del cajon (solo telefono) */}
        {open && <div aria-hidden onClick={closeDrawer} className="fixed inset-0 z-[60] bg-black/40 md:hidden" />}

        {/* SIDEBAR: menu del portal lender v1.13 (6 entradas, CTA, pie).
            Cajon en telefono (< md), riel de iconos de 64px en tableta (md a < lg), completo en escritorio (lg+). */}
        <nav
          id="lender-sidebar"
          aria-label={sb.navAria}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeDrawer(); }}
          className={`flex shrink-0 flex-col overflow-y-auto border-[#e6ebf1] bg-white py-4 md:py-[20px] max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[70] max-md:w-[280px] max-md:max-w-[85vw] max-md:border-r max-md:overscroll-contain max-md:shadow-xl max-md:duration-200 max-md:ease-out max-md:motion-reduce:transition-none md:max-lg:sticky md:max-lg:top-[60px] md:max-lg:h-[calc(100vh-60px)] md:w-16 md:border-r lg:w-1/5 lg:min-w-[220px] lg:max-w-[260px] ${open ? "max-md:visible max-md:translate-x-0 max-md:transition-transform" : "max-md:invisible max-md:-translate-x-full max-md:transition-[transform,visibility]"}`}
        >
          {/* Cabecera del cajon (solo telefono) */}
          <div className="mb-2 flex flex-col gap-3 border-b border-[#e6ebf1] px-[18px] pb-3 md:hidden">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-[700] text-[#0a2540]">{sb.drawerTitle}</span>
              <button
                ref={closeRef}
                type="button"
                aria-label={sb.closeAria}
                title={sb.closeAria}
                onClick={closeDrawer}
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-[6px] text-[#8898aa] hover:bg-[#f6f9fc] hover:text-[#0a2540] focus-visible:outline-2 focus-visible:outline-[#635bff]"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="sm:hidden empty:hidden"><DashboardSwitcher /></div>
          </div>
          <div className="px-4 md:px-[20px] pb-2 md:pb-[8px] pt-2 md:pt-[16px] text-[10px] md:text-[11px] font-[700] uppercase tracking-[0.8px] text-[#aab7c4] md:max-lg:hidden">
            {sb.menu}
          </div>
          {!isVerified && (
            <Link href="/lenderDashboard/verification" title={sb.verifyMsg} className={`flex items-center gap-[10px] mx-4 md:max-lg:mx-auto md:max-lg:justify-center md:max-lg:px-2 md:mx-[14px] mb-3 md:mb-[12px] rounded-[6px] px-3 md:px-[12px] py-2 md:py-[10px] text-[12px] md:text-[13px] font-[700] text-[#b45309] bg-[#fff8e1] border border-[#fcd34d] transition-all hover:bg-[#ffecb3] ${pathname.includes("verification") ? "bg-[#ffecb3] shadow-sm" : "animate-pulse shadow-sm"}`}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="shrink-0"><path d="M8 1.5L1.5 13h13L8 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M8 6v3M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              <span className={lbl}>{sb.verifyMsg}</span>
            </Link>
          )}

          {/* 6 entradas principales */}
          <Link title={sb.dashboard} href="/lenderDashboard" aria-current={pathname === "/lenderDashboard" ? "page" : undefined} className={`${navItemBase} ${pathname === "/lenderDashboard" ? navItemActive : ""}`}>
            <LayoutDashboard size={18} aria-hidden className={`shrink-0 ${pathname === "/lenderDashboard" ? "opacity-100" : "opacity-50"}`} />
            <span className={lbl}>{sb.dashboard}</span>
          </Link>
          <Link title={sb.deals} href="/lenderDashboard/browse-deals" aria-current={dealsActive ? "page" : undefined} className={`${navItemBase} ${dealsActive ? navItemActive : ""}`}>
            <Handshake size={18} aria-hidden className={`shrink-0 ${dealsActive ? "opacity-100" : "opacity-50"}`} />
            <span className={lbl}>{sb.deals}</span>
            {browseCount > 0 && (
              <span className="ml-auto rounded-[10px] bg-[#635bff] px-[7px] py-[1px] text-[10px] font-[700] text-white md:max-lg:absolute md:max-lg:right-[6px] md:max-lg:top-[4px] md:max-lg:ml-0 md:max-lg:px-[5px] md:max-lg:text-[9px] md:max-lg:leading-[14px]">{browseCount}</span>
            )}
          </Link>
          <Link title={sb.payments} href="/lenderDashboard/payments" aria-current={pathname.includes("payments") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("payments") ? navItemActive : ""}`}>
            <CreditCard size={18} aria-hidden className={`shrink-0 ${pathname.includes("payments") ? "opacity-100" : "opacity-50"}`} />
            <span className={lbl}>{sb.payments}</span>
          </Link>
          <Link title={sb.contacts} href="/lenderDashboard/contacts" aria-current={pathname.includes("contacts") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("contacts") ? navItemActive : ""}`}>
            <Users size={18} aria-hidden className={`shrink-0 ${pathname.includes("contacts") ? "opacity-100" : "opacity-50"}`} />
            <span className={lbl}>{sb.contacts}</span>
          </Link>
          {/* Documents: todavia no hay pagina del lender; se muestra deshabilitado */}
          <div aria-disabled="true" title={`${sb.documents} · ${sb.comingSoon}`} className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466] md:max-lg:items-center`}>
            <FolderOpen size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50 md:max-lg:mt-0" />
            <span className="flex min-w-0 flex-col items-start gap-1 md:max-lg:sr-only">
              <span>{sb.documents}</span>
              <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
            </span>
          </div>
          <Link title={sb.settings} href="/lenderDashboard/settings" aria-current={pathname.includes("settings") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("settings") ? navItemActive : ""}`}>
            <Settings size={18} aria-hidden className={`shrink-0 ${pathname.includes("settings") ? "opacity-100" : "opacity-50"}`} />
            <span className={lbl}>{sb.settings}</span>
          </Link>

          {/* CTA */}
          <Link href="/lenderDashboard/browse-deals" title={sb.reviewDeals} className="mx-4 md:mx-[14px] mt-4 block rounded-[7px] bg-[#635bff] p-[10px] text-center font-sans text-[13px] font-[700] text-white no-underline transition-colors hover:bg-[#4f46e5] md:max-lg:mx-auto md:max-lg:flex md:max-lg:h-11 md:max-lg:w-11 md:max-lg:shrink-0 md:max-lg:items-center md:max-lg:justify-center md:max-lg:p-0">
            <span aria-hidden className="hidden text-[18px] leading-none md:max-lg:inline">👊</span>
            <span className={lbl}>{sb.reviewDeals} <span aria-hidden>👊</span></span>
          </Link>
          {/* Invite a Borrower: no existe todavia un flujo de invitacion para el lender */}
          <div aria-disabled="true" title={`${sb.inviteBorrower} · ${sb.comingSoon}`} className="mx-4 md:mx-[14px] mt-3 flex cursor-not-allowed flex-col items-center justify-center gap-1.5 rounded-[7px] border-[1.5px] border-[#e6ebf1] p-[8px] text-center font-sans text-[13px] font-[600] text-[#8898aa] md:max-lg:mx-auto md:max-lg:h-11 md:max-lg:w-11 md:max-lg:shrink-0 md:max-lg:p-0">
            <span className="flex items-center gap-2"><UserPlus size={16} aria-hidden className="shrink-0 md:max-lg:h-[18px] md:max-lg:w-[18px]" /><span className={lbl}>{sb.inviteBorrower}</span></span>
            <span className="shrink-0 rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2 md:max-lg:sr-only">{sb.comingSoon}</span>
          </div>

          {/* Pie del menu */}
          <div className="mt-4 flex flex-col border-t border-[#e6ebf1] pt-3 md:mt-auto">
            <Link title={sb.affiliates} href="/affiliate-dashboard" aria-current={pathname.includes("affiliate") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("affiliate") ? navItemActive : ""}`}>
              <Share2 size={18} aria-hidden className={`shrink-0 ${pathname.includes("affiliate") ? "opacity-100" : "opacity-50"}`} />
              <span className={lbl}>{sb.affiliates}</span>
            </Link>
            <Link title={sb.entities} href="/lenderDashboard/entities" aria-current={pathname.includes("entities") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("entities") ? navItemActive : ""}`}>
              <Building2 size={18} aria-hidden className={`shrink-0 ${pathname.includes("entities") ? "opacity-100" : "opacity-50"}`} />
              <span className={lbl}>{sb.entities}</span>
            </Link>
            {/* Support y Ask Lendy: sin pagina todavia */}
            <div aria-disabled="true" title={`${sb.support} · ${sb.comingSoon}`} className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466] md:max-lg:items-center`}>
              <LifeBuoy size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50 md:max-lg:mt-0" />
              <span className="flex min-w-0 flex-col items-start gap-1 md:max-lg:sr-only">
                <span>{sb.support}</span>
                <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
              </span>
            </div>
            <div aria-disabled="true" title={`${sb.askLendy} · ${sb.comingSoon}`} className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466] md:max-lg:items-center`}>
              <CircleHelp size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50 md:max-lg:mt-0" />
              <span className="flex min-w-0 flex-col items-start gap-1 md:max-lg:sr-only">
                <span>{sb.askLendy}</span>
                <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
              </span>
            </div>
          </div>
        </nav>
        {/* MAIN CONTENT */}
        <div inert={open} className="flex-1 px-4 py-6 sm:px-6 md:px-8 max-md:pl-7 max-lg:min-w-0 lg:px-[32px] lg:py-[28px]">
          {children}
        </div>
      </div>
    </div>
  );
}