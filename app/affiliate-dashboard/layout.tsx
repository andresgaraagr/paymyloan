"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import LogoutButton from "@/app/components/ambos/LogoutButton";
import LangToggle from "@/app/components/ambos/LangToggle";
import ThemeToggle from "@/app/components/ambos/ThemeToggle";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { useAffiliate, affText } from "@/app/lib/affiliates";
import { AffiliateCtx } from "./AffiliateContext";
import Gate from "./Gate";
import { useDrawerSidebar } from "@/app/components/ambos/useDrawerSidebar";
import { LayoutGrid, Clock, Users, Share2, User, CreditCard, ChevronRight, X, type LucideIcon } from "lucide-react";

export default function AffiliateDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell isMinimal={true}>
      <AffiliateLayoutContent>{children}</AffiliateLayoutContent>
    </SiteShell>
  );
}

function AffiliateLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t, lang } = useSite();
  const sb = t.affiliateDashboard.sidebar;
  const a = affText(lang);
  const aff = useAffiliate();
  const [name, setName] = useState("");
  useEffect(() => {
    api<{ user?: { name?: string } }>(API_ROUTES.auth.me).then((d) => setName(d.user?.name ?? "")).catch(() => {});
  }, []);
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";

  // Cajon del menu en telefono (< md); riel de 64px en tableta (md a < lg); completo en escritorio.
  const { open, openDrawer, closeDrawer, tabRef, closeRef } = useDrawerSidebar();

  const navItemBase = "flex items-center gap-[10px] px-[20px] py-[10px] max-md:py-[13px] md:max-lg:justify-center md:max-lg:gap-0 md:max-lg:px-0 md:max-lg:py-[13px] text-[13px] text-ink-2 cursor-pointer relative no-underline hover:bg-surface-2 hover:text-ink transition-all border-l-[3px] border-transparent";
  const navItemActive = "text-accent font-[700] border-l-accent bg-accent-soft";
  const iconBase = "w-[16px] h-[16px] opacity-60 max-lg:shrink-0 md:max-lg:w-[18px] md:max-lg:h-[18px]";
  const iconActive = "opacity-100";
  // En el riel (tableta) la etiqueta queda solo para lectores de pantalla, ademas del title.
  const lbl = "md:max-lg:sr-only";

  const link = (href: string, active: boolean, label: string, Icon: LucideIcon) => (
    <Link href={href} title={label} className={`${navItemBase} ${active ? navItemActive : ""}`}>
      <Icon aria-hidden className={`${iconBase} ${active ? iconActive : ""}`} />
      <span className={lbl}>{label}</span>
    </Link>
  );

  return (
    <div className="flex flex-col min-h-screen bg-bg font-sans text-ink">
      {/* NAVBAR */}
      <nav inert={open} className="fixed top-0 left-0 right-0 z-50 flex h-[52px] items-center justify-between border-b border-rule bg-surface px-4 sm:px-[28px]">
        <Link href="/" className="text-[17px] font-[800] tracking-[-0.3px] text-ink no-underline">
          PayMy<span className="text-accent">Loan</span>.ai
        </Link>
        <div className="flex items-center gap-3 sm:gap-[16px]">
          <div className="text-[12px] text-ink-3 hidden sm:block">{a.portal}</div>
          <LangToggle className="h-[30px] rounded-[4px] px-2 text-[11px] font-[700] text-ink-3 hover:bg-surface-2 hover:text-ink transition-colors" />
          <ThemeToggle className="h-[30px] w-[30px] rounded-[4px] text-ink-3 hover:bg-surface-2 hover:text-ink transition-colors" iconSize={15} />
          
          <div className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-accent text-[13px] font-[700] text-white">
            {initials}
          </div>
          <div className="text-[13px] font-[600] text-ink hidden sm:block">{name}</div>
        </div>
      </nav>

      {/* LAYOUT PRINCIPAL */}
      <div className="flex flex-1 pt-[52px]">
        {/* Pestana del borde (solo telefono): abre el cajon */}
        <button
          ref={tabRef}
          type="button"
          aria-expanded={open}
          aria-controls="affiliate-sidebar"
          aria-label={sb.openAria}
          title={sb.tabLabel}
          tabIndex={open ? -1 : 0}
          onClick={openDrawer}
          className={`fixed left-0 top-1/2 z-40 flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-[8px] border border-l-0 border-rule bg-surface text-ink-3 shadow-sm transition-opacity hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent md:hidden max-md:motion-reduce:transition-none ${open ? "pointer-events-none opacity-0" : ""}`}
        >
          <ChevronRight size={16} aria-hidden />
        </button>

        {/* Fondo oscuro del cajon (solo telefono) */}
        {open && <div aria-hidden onClick={closeDrawer} className="fixed inset-0 z-[60] bg-black/40 md:hidden" />}

        {/* SIDEBAR: cajon en telefono (< md), riel de iconos de 64px en tableta (md a < lg), completo en escritorio (lg+) */}
        <nav
          id="affiliate-sidebar"
          aria-label={sb.navAria}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeDrawer(); }}
          className={`flex flex-col border-r border-rule bg-surface py-[20px] overflow-y-auto max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[70] max-md:w-[280px] max-md:max-w-[85vw] max-md:overscroll-contain max-md:shadow-xl max-md:duration-200 max-md:ease-out max-md:motion-reduce:transition-none md:fixed md:top-[52px] md:bottom-0 md:left-0 md:z-30 md:w-16 lg:w-[200px] ${open ? "max-md:visible max-md:translate-x-0 max-md:transition-transform" : "max-md:invisible max-md:-translate-x-full max-md:transition-[transform,visibility]"}`}
        >
          {/* Cabecera del cajon (solo telefono) */}
          <div className="mb-2 flex items-center justify-between border-b border-rule px-[20px] pb-3 md:hidden">
            <span className="text-[13px] font-[700] text-ink">{sb.drawerTitle}</span>
            <button
              ref={closeRef}
              type="button"
              aria-label={sb.closeAria}
              title={sb.closeAria}
              onClick={closeDrawer}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-[6px] text-ink-3 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          {link("/affiliate-dashboard", pathname === "/affiliate-dashboard", sb.dashboard, LayoutGrid)}
          {link("/affiliate-dashboard/earningsHistory", pathname.includes("earningsHistory"), sb.earnings, Clock)}
          {link("/affiliate-dashboard/myReferrals", pathname.includes("myReferrals"), sb.referrals, Users)}
          {link("/affiliate-dashboard/shareTools", pathname.includes("shareTools"), sb.shareTools, Share2)}
          {link("/affiliate-dashboard/account", pathname.includes("account"), sb.account, User)}
          {link("/affiliate-dashboard/payouts", pathname.includes("payouts"), sb.payouts, CreditCard)}

          {/* BOTON DE LOGOUT */}
          <div className="mt-auto border-t border-rule pt-4 px-[20px] md:max-lg:px-0">
            <LogoutButton
              className="w-full flex items-center gap-[10px] py-[8px] max-md:py-[12px] text-[13px] font-[500] text-ink-2 hover:text-crit transition-colors md:max-lg:justify-center md:max-lg:gap-0 md:max-lg:py-[14px]"
              iconSize={16}
              labelClassName="md:max-lg:sr-only"
            />
          </div>
        </nav>

        {/* MAIN CONTENT */}
        <div inert={open} className="min-w-0 flex-1 p-[32px] max-md:py-5 max-md:pl-7 max-md:pr-4 md:ml-16 lg:ml-[200px]">
          <AffiliateCtx.Provider value={aff}>
            <Gate>{children}</Gate>
          </AffiliateCtx.Provider>
        </div>
      </div>
    </div>
  );
}