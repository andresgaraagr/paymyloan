"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import LogoutButton from "@/app/components/ambos/LogoutButton";
import LangToggle from "@/app/components/ambos/LangToggle";
import ThemeToggle from "@/app/components/ambos/ThemeToggle";
import { useState, useEffect } from "react";
import { useDrawerSidebar } from "@/app/components/ambos/useDrawerSidebar";
import { BadgeCheck, ChevronRight, CreditCard, FileClock, Handshake, LayoutDashboard, Landmark, Package, Settings, Share2, Tag, TrendingUp, Users, UsersRound, X, type LucideIcon } from "lucide-react";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api } from "@/app/lib/apiFetch";
import type { Paginated, SafeUser } from "@/app/types/api";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell isMinimal={true}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SiteShell>
  );
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useSite();
  const nav = t.dashboardAdmin.nav;
  const dr = t.dashboardAdmin.drawer;
  const router = useRouter();
  const [admin, setAdmin] = useState<SafeUser | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  // Cajon del menu en telefono (< md); riel de 64px en tableta (md a < lg); completo en escritorio.
  const { open, openDrawer, closeDrawer, tabRef, closeRef } = useDrawerSidebar();

  // Guardia de todo /adminDashboard: sin sesion o sin rol ADMIN se manda al login
  // (apiFetch ya limpia la sesion en 401).
  useEffect(() => {
    if (!localStorage.getItem("accessToken")) return router.push("/login");
    api<{ user: SafeUser }>(API_ROUTES.auth.me)
      .then(({ user }) => (user?.role === "ADMIN" ? setAdmin(user) : router.push("/login")))
      .catch(() => router.push("/login"));
  }, [router]);

  // Se vuelve a pedir al cambiar de ruta para que el contador no quede viejo tras aprobar/rechazar.
  useEffect(() => {
    api<Paginated<unknown>>(`${API_ROUTES.admin.verifications}?status=PENDING&pageSize=1`)
      .then((data) => setPendingCount(data.total ?? 0))
      .catch(() => setPendingCount(0));
  }, [pathname]);

  // Clases base compartidas para los enlaces del sidebar
  const navItemBase = "flex items-center gap-[9px] px-[18px] py-[8px] max-md:py-[12px] md:max-lg:justify-center md:max-lg:gap-0 md:max-lg:px-0 md:max-lg:py-[13px] text-[13px] font-[500] text-[#425466] cursor-pointer relative no-underline hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors w-full text-left";
  const navItemActive = "text-[#635bff] bg-[#f0efff] font-[600] before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-[#635bff] before:rounded-r-[2px]";
  // En el riel (tableta) la etiqueta queda solo para lectores de pantalla, ademas del title.
  const lbl = "md:max-lg:sr-only";
  const headingBase = "px-[18px] pb-[6px] text-[10px] font-[700] uppercase tracking-[0.8px] text-[#aab7c4] md:max-lg:mx-3 md:max-lg:px-0 md:max-lg:pb-0";

  // Ayudante para marcar la seccion activa segun la URL
  const checkActive = (path: string) => {
    if (path === "/adminDashboard") {
      return pathname === "/adminDashboard" ? navItemActive : "";
    }
    return pathname.startsWith(path) ? navItemActive : "";
  };

  if (!admin) {
    return <div className="flex min-h-screen items-center justify-center bg-bg text-ink-3">{t.dashboardAdmin.loading}</div>;
  }

  const initials = admin.name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  // Un enlace del menu: icono (solo en el riel), etiqueta y, si aplica, contador.
  const item = (href: string, label: string, Icon: LucideIcon, extra = "", count = 0) => (
    <Link key={href} href={href} title={label} className={`${navItemBase} ${checkActive(href)} ${extra}`}>
      <Icon size={18} aria-hidden className="hidden shrink-0 md:max-lg:block" />
      <span className={lbl}>{label}</span>
      {count > 0 && (
        <span className="ml-auto rounded-[10px] bg-[#c62626] px-[7px] py-[1px] text-[10px] font-[700] text-white md:max-lg:absolute md:max-lg:right-[6px] md:max-lg:top-[4px] md:max-lg:ml-0 md:max-lg:px-[5px]">{count}</span>
      )}
    </Link>
  );

  return (
    <div className="flex h-screen flex-col bg-[#f6f9fc] font-sans text-[#0a2540]">
      {/* NAVBAR SUPERIOR */}
      <nav inert={open} className="sticky top-0 z-50 flex h-[52px] items-center justify-between border-b border-[#e6ebf1] bg-white px-4 sm:px-[28px]">
        <Link href="/" className="text-[16px] font-[800] tracking-[-0.3px] text-[#635bff] no-underline flex items-center">
          PayMy<span className="text-[#0a2540]">Loan</span>.ai 
          <span className="ml-3 rounded-md bg-red-100 dark:bg-red-900/30 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:text-red-400 uppercase tracking-widest border border-red-200 dark:border-red-800">
            Admin
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-[14px]">
          <LangToggle className="h-[30px] rounded-[4px] px-2 text-[11px] font-[700] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors" />
          <ThemeToggle className="h-[30px] w-[30px] rounded-[4px] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#0a2540] transition-colors" iconSize={15} />
          <LogoutButton className="h-[30px] rounded-[4px] px-2 text-[11px] font-[700] text-[#aab7c4] hover:bg-[#f6f9fc] hover:text-[#c62626] transition-colors" iconSize={15} />
          <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#0a2540] text-[12px] font-[700] text-white sm:ml-2">
            {initials}
          </div>
        </div>
      </nav>

      {/* LAYOUT PRINCIPAL (SIDEBAR + CONTENIDO) */}
      <div className="relative flex min-h-0 flex-1">
        {/* Pestana del borde (solo telefono): abre el cajon */}
        <button
          ref={tabRef}
          type="button"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          aria-label={dr.openAria}
          title={dr.tabLabel}
          tabIndex={open ? -1 : 0}
          onClick={openDrawer}
          className={`fixed left-0 top-1/2 z-40 flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-[8px] border border-l-0 border-[#e6ebf1] bg-white text-[#8898aa] shadow-sm transition-opacity hover:bg-[#f6f9fc] hover:text-[#0a2540] focus-visible:outline-2 focus-visible:outline-[#635bff] md:hidden max-md:motion-reduce:transition-none ${open ? "pointer-events-none opacity-0" : ""}`}
        >
          <ChevronRight size={16} aria-hidden />
        </button>

        {/* Fondo oscuro del cajon (solo telefono) */}
        {open && <div aria-hidden onClick={closeDrawer} className="fixed inset-0 z-[60] bg-black/40 md:hidden" />}

        {/* SIDEBAR LATERAL: cajon en telefono (< md), riel de iconos de 64px en tableta (md a < lg), completo en escritorio (lg+) */}
        <nav
          id="admin-sidebar"
          aria-label={dr.navAria}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeDrawer(); }}
          className={`flex shrink-0 flex-col border-r border-[#e6ebf1] bg-white py-[16px] overflow-y-auto scrollbar-thin max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[70] max-md:w-[280px] max-md:max-w-[85vw] max-md:overscroll-contain max-md:shadow-xl max-md:duration-200 max-md:ease-out max-md:motion-reduce:transition-none md:w-16 lg:w-[200px] ${open ? "max-md:visible max-md:translate-x-0 max-md:transition-transform" : "max-md:invisible max-md:-translate-x-full max-md:transition-[transform,visibility]"}`}
        >
          {/* Cabecera del cajon (solo telefono) */}
          <div className="mb-2 flex items-center justify-between border-b border-[#e6ebf1] px-[18px] pb-3 md:hidden">
            <span className="text-[13px] font-[700] text-[#0a2540]">{dr.drawerTitle}</span>
            <button
              ref={closeRef}
              type="button"
              aria-label={dr.closeAria}
              title={dr.closeAria}
              onClick={closeDrawer}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-[6px] text-[#8898aa] hover:bg-[#f6f9fc] hover:text-[#0a2540] focus-visible:outline-2 focus-visible:outline-[#635bff]"
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          <div className={`${headingBase} pt-[6px] md:max-lg:pt-0`}>
            <span className={lbl}>{nav.sectionPlatform}</span>
          </div>
          {item("/adminDashboard", nav.overview, LayoutDashboard)}
          {item("/adminDashboard/deals", nav.allDeals, Handshake)}
          {item("/adminDashboard/lenders", nav.lenders, Landmark)}
          {item("/adminDashboard/borrowers", nav.borrowers, Users)}
          {item("/adminDashboard/verifications", nav.verifications, BadgeCheck, "", pendingCount)}

          <div className={`${headingBase} pt-[14px] md:max-lg:mt-2 md:max-lg:border-t md:max-lg:border-[#e6ebf1] md:max-lg:pt-0`}>
            <span className={lbl}>{nav.sectionBusiness}</span>
          </div>
          {item("/adminDashboard/revenue", nav.revenue, TrendingUp)}
          {item("/adminDashboard/payments", nav.payments, CreditCard)}
          {item("/adminDashboard/affiliates", nav.affiliates, Share2)}
          {item("/adminDashboard/catalog", nav.catalog, Package)}
          {item("/adminDashboard/promo-codes", nav.promoCodes, Tag)}

          <div className={`${headingBase} pt-[14px] md:max-lg:mt-2 md:max-lg:border-t md:max-lg:border-[#e6ebf1] md:max-lg:pt-0`}>
            <span className={lbl}>{nav.sectionSystem}</span>
          </div>
          {item("/adminDashboard/users", t.adminUsersList.title, UsersRound, pathname.startsWith("/adminDashboard/add-user") ? navItemActive : "")}
          {item("/adminDashboard/audit-logs", nav.auditLogs, FileClock)}
          {item("/adminDashboard/settings", nav.settings, Settings)}

          {/* BOTON DE LOGOUT ABAJO */}
          <div className="mt-auto border-t border-[#e6ebf1] pt-4 px-[18px] md:max-lg:px-0">
            <LogoutButton
              className="w-full flex items-center gap-[9px] py-[8px] max-md:py-[12px] text-[13px] font-[500] text-[#425466] hover:text-[#c62626] transition-colors md:max-lg:justify-center md:max-lg:gap-0 md:max-lg:py-[14px]"
              iconSize={16}
              labelClassName="md:max-lg:sr-only"
            />
          </div>
        </nav>

        {/* CONTENIDO PRINCIPAL (Se inyecta automáticamente aquí) */}
        <div inert={open} className="min-w-0 flex-1 bg-[#f6f9fc] px-[32px] py-[28px] max-md:py-5 max-md:pl-7 max-md:pr-4 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
