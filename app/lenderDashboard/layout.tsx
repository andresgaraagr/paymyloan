"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import LogoutButton from "@/app/components/ambos/LogoutButton";
import DashboardSwitcher from "@/app/components/ambos/DashboardSwitcher";
import LangToggle from "@/app/components/ambos/LangToggle";
import ThemeToggle from "@/app/components/ambos/ThemeToggle";
import { useUnreadMessages } from "@/app/lib/useUnreadMessages";
import { useUnreadNotifications } from "@/app/lib/useUnreadNotifications";
import { Building2, CreditCard, FolderOpen, Handshake, LayoutDashboard, LifeBuoy, CircleHelp, Settings, Share2, Users, UserPlus } from "lucide-react";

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
  const navItemBase = "flex items-center gap-2 sm:gap-[10px] px-4 sm:px-[20px] py-2.5 sm:py-[10px] text-[13px] sm:text-[14px] font-[500] text-[#425466] cursor-pointer relative no-underline hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors w-full text-left";
  const navItemActive = "text-[#635bff] bg-[#f0efff] font-[600] before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-[#635bff] before:rounded-r-[2px]";

  return (
    <div className="flex flex-col min-h-screen bg-[#f6f9fc] font-sans text-[#0a2540]">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 flex h-14 sm:h-[60px] items-center justify-between border-b border-[#e6ebf1] bg-white px-4 sm:px-6 lg:px-[32px]">
        <Link href="/" className="text-[16px] sm:text-[18px] font-[800] tracking-[-0.3px] text-[#635bff] no-underline">
          PayMy<span className="text-[#0a2540]">Loan</span>.ai
        </Link>
        <div className="flex items-center gap-2 sm:gap-[16px]">
          <DashboardSwitcher />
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
      <div className="flex flex-1 flex-col md:flex-row">
        {/* SIDEBAR: menu del portal lender v1.13 (6 entradas, CTA, pie) */}
        <nav aria-label={sb.navAria} className="flex w-full md:w-1/4 lg:w-1/5 md:max-w-[260px] md:min-w-[220px] shrink-0 flex-col border-b md:border-b-0 md:border-r border-[#e6ebf1] bg-white py-4 md:py-[20px]">
          <div className="px-4 md:px-[20px] pb-2 md:pb-[8px] pt-2 md:pt-[16px] text-[10px] md:text-[11px] font-[700] uppercase tracking-[0.8px] text-[#aab7c4]">
            {sb.menu}
          </div>
          {!isVerified && (
            <Link href="/lenderDashboard/verification" className={`flex items-center gap-[10px] mx-4 md:mx-[14px] mb-3 md:mb-[12px] rounded-[6px] px-3 md:px-[12px] py-2 md:py-[10px] text-[12px] md:text-[13px] font-[700] text-[#b45309] bg-[#fff8e1] border border-[#fcd34d] transition-all hover:bg-[#ffecb3] ${pathname.includes("verification") ? "bg-[#ffecb3] shadow-sm" : "animate-pulse shadow-sm"}`}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="shrink-0"><path d="M8 1.5L1.5 13h13L8 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M8 6v3M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              {sb.verifyMsg}
            </Link>
          )}

          {/* 6 entradas principales */}
          <Link href="/lenderDashboard" aria-current={pathname === "/lenderDashboard" ? "page" : undefined} className={`${navItemBase} ${pathname === "/lenderDashboard" ? navItemActive : ""}`}>
            <LayoutDashboard size={18} aria-hidden className={`shrink-0 ${pathname === "/lenderDashboard" ? "opacity-100" : "opacity-50"}`} />
            {sb.dashboard}
          </Link>
          <Link href="/lenderDashboard/browse-deals" aria-current={dealsActive ? "page" : undefined} className={`${navItemBase} ${dealsActive ? navItemActive : ""}`}>
            <Handshake size={18} aria-hidden className={`shrink-0 ${dealsActive ? "opacity-100" : "opacity-50"}`} />
            {sb.deals}
            {browseCount > 0 && (
              <span className="ml-auto rounded-[10px] bg-[#635bff] px-[7px] py-[1px] text-[10px] font-[700] text-white">{browseCount}</span>
            )}
          </Link>
          <Link href="/lenderDashboard/payments" aria-current={pathname.includes("payments") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("payments") ? navItemActive : ""}`}>
            <CreditCard size={18} aria-hidden className={`shrink-0 ${pathname.includes("payments") ? "opacity-100" : "opacity-50"}`} />
            {sb.payments}
          </Link>
          <Link href="/lenderDashboard/contacts" aria-current={pathname.includes("contacts") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("contacts") ? navItemActive : ""}`}>
            <Users size={18} aria-hidden className={`shrink-0 ${pathname.includes("contacts") ? "opacity-100" : "opacity-50"}`} />
            {sb.contacts}
          </Link>
          {/* Documents: todavia no hay pagina del lender; se muestra deshabilitado */}
          <div aria-disabled="true" className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466]`}>
            <FolderOpen size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50" />
            <span className="flex min-w-0 flex-col items-start gap-1">
              <span>{sb.documents}</span>
              <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
            </span>
          </div>
          <Link href="/lenderDashboard/settings" aria-current={pathname.includes("settings") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("settings") ? navItemActive : ""}`}>
            <Settings size={18} aria-hidden className={`shrink-0 ${pathname.includes("settings") ? "opacity-100" : "opacity-50"}`} />
            {sb.settings}
          </Link>

          {/* CTA */}
          <Link href="/lenderDashboard/browse-deals" className="mx-4 md:mx-[14px] mt-4 block rounded-[7px] bg-[#635bff] p-[10px] text-center font-sans text-[13px] font-[700] text-white no-underline transition-colors hover:bg-[#4f46e5]">
            {sb.reviewDeals} <span aria-hidden>👊</span>
          </Link>
          {/* Invite a Borrower: no existe todavia un flujo de invitacion para el lender */}
          <div aria-disabled="true" className="mx-4 md:mx-[14px] mt-3 flex cursor-not-allowed flex-col items-center justify-center gap-1.5 rounded-[7px] border-[1.5px] border-[#e6ebf1] p-[8px] text-center font-sans text-[13px] font-[600] text-[#8898aa]">
            <span className="flex items-center gap-2"><UserPlus size={16} aria-hidden className="shrink-0" />{sb.inviteBorrower}</span>
            <span className="shrink-0 rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
          </div>

          {/* Pie del menu */}
          <div className="mt-4 flex flex-col border-t border-[#e6ebf1] pt-3 md:mt-auto">
            <Link href="/affiliate-dashboard" aria-current={pathname.includes("affiliate") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("affiliate") ? navItemActive : ""}`}>
              <Share2 size={18} aria-hidden className={`shrink-0 ${pathname.includes("affiliate") ? "opacity-100" : "opacity-50"}`} />
              {sb.affiliates}
            </Link>
            <Link href="/lenderDashboard/entities" aria-current={pathname.includes("entities") ? "page" : undefined} className={`${navItemBase} ${pathname.includes("entities") ? navItemActive : ""}`}>
              <Building2 size={18} aria-hidden className={`shrink-0 ${pathname.includes("entities") ? "opacity-100" : "opacity-50"}`} />
              {sb.entities}
            </Link>
            {/* Support y Ask Lendy: sin pagina todavia */}
            <div aria-disabled="true" className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466]`}>
              <LifeBuoy size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50" />
              <span className="flex min-w-0 flex-col items-start gap-1">
                <span>{sb.support}</span>
                <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
              </span>
            </div>
            <div aria-disabled="true" className={`${navItemBase} cursor-not-allowed items-start opacity-60 hover:bg-transparent hover:text-[#425466]`}>
              <CircleHelp size={18} aria-hidden className="mt-[1px] shrink-0 opacity-50" />
              <span className="flex min-w-0 flex-col items-start gap-1">
                <span>{sb.askLendy}</span>
                <span className="rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-2">{sb.comingSoon}</span>
              </span>
            </div>
          </div>
        </nav>
        {/* MAIN CONTENT */}
        <div className="flex-1 px-4 py-6 sm:px-6 md:px-8 lg:px-[32px] lg:py-[28px]">
          {children}
        </div>
      </div>
    </div>
  );
}