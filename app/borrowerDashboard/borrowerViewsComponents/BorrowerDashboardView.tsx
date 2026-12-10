"use client";
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSite } from "@/app/components/layout/SiteShell";
import { apiFetch } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { computeChecklist } from "@/app/lib/borrowerChecklist";
import { ToDo } from './BorrowerMainDashboard/ToDo';
import { PaymentsTable } from './BorrowerMainDashboard/PaymentsTable';
import { BorrowerCard } from './BorrowerMainDashboard/BorrowerCard';
import { BorrowerWaitingOnYou } from './BorrowerMainDashboard/BorrowerWaitingOnYou';

export default function BorrowerDashboardView() {
  const { t, lang } = useSite();
  const dict = t;
  const isEs = lang === "es";
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        // Consulta de perfil y contratos al backend usando la API de referencia
        // Las llamadas del checklist (tratos y entidad) van en el mismo Promise.all: sin parpadeo.
        // Si una falla queda en null y ese item queda pendiente.
        const [meRes, contractsRes, requestsRes, verificationRes] = await Promise.all([
          apiFetch(API_ROUTES.auth.me).catch(() => null),
          apiFetch(API_ROUTES.contracts.base).catch(() => null),
          apiFetch(`${API_ROUTES.borrowers.meLoanRequests}?pageSize=100`).catch(() => null),
          apiFetch(API_ROUTES.borrowers.meVerification).catch(() => null)
        ]);
        const dataOf = async (res: Response | null) =>
          res && res.ok ? ((await res.json().catch(() => null))?.data ?? null) : null;
        const verification = await dataOf(verificationRes);
        const checklist = computeChecklist(await dataOf(requestsRes), verification);

        const d = dict.dashboardBorrower;
        let userInitials = "—";
        let userName = "—";
        let memberSince = "—";
        let dealsClosed = 0;
        let activeLoans = 0;
        let totalBorrowed = 0;
        let contracts: any[] = [];

        if (meRes && meRes.ok) {
          const meJson = await meRes.json();
          const user = meJson.data?.user;
          const name = user?.name || "";
          if (name) {
            userName = name;
            userInitials = name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();
          }
          if (user?.createdAt) {
            memberSince = d.memberSince.replace("{year}", String(new Date(user.createdAt).getFullYear()));
          }
        }

        if (contractsRes && contractsRes.ok) {
          const cJson = await contractsRes.json();
          contracts = cJson.data?.items || [];
          dealsClosed = contracts.filter((c: any) => c.status === "PAID_OFF").length;
          activeLoans = contracts.filter((c: any) => c.status === "ACTIVE" || c.status === "DELINQUENT").length;
          totalBorrowed = contracts.reduce((acc: number, c: any) => acc + Number(c.currentTerms?.principalAmount || 0), 0);
        }

        const vStatus = verification?.status as string | undefined;
        const reportStatus = vStatus === "APPROVED" ? d.reportApproved
          : vStatus === "PENDING" ? d.reportPending
          : vStatus === "REJECTED" ? d.reportRejected
          : d.reportNotStarted;

        const active = contracts.filter((c: any) => c.status === "ACTIVE" || c.status === "DELINQUENT" || c.status === "PAID_OFF");
        const scheduleGroups = await Promise.all(active.slice(0, 20).map(async (c: any) => {
          const res = await apiFetch(API_ROUTES.contracts.schedule(c.id)).catch(() => null);
          const rows = res && res.ok ? ((await res.json().catch(() => null))?.data ?? []) : [];
          const list = Array.isArray(rows) ? rows : rows?.items || [];
          return list.map((row: any) => ({
            ...row,
            property: c.property?.addressLine1 || "—",
            lender: c.lenderCompany?.companyName || "—",
            interest: c.currentTerms?.interestRate != null ? `${c.currentTerms.interestRate}%` : "—",
          }));
        }));
        const flat = scheduleGroups.flat();
        const money = (v: unknown) => {
          const n = Number(v);
          return Number.isFinite(n) ? n.toLocaleString("en-US", { style: "currency", currency: "USD" }) : "—";
        };
        const when = (iso?: string) => iso ? new Date(iso).toLocaleDateString(isEs ? "es-MX" : "en-US") : "—";
        const upcoming = flat
          .filter((r: any) => r.status === "PENDING" || r.status === "PARTIALLY_PAID")
          .sort((a: any, b: any) => String(a.dueDate).localeCompare(String(b.dueDate)))
          .slice(0, 5)
          .map((r: any) => ({ property: r.property, lender: r.lender, interest: r.interest, dueDate: when(r.dueDate), amount: money(r.totalDue) }));
        const recent = flat
          .filter((r: any) => r.status === "PAID")
          .sort((a: any, b: any) => String(b.paidInFullAt || "").localeCompare(String(a.paidInFullAt || "")))
          .slice(0, 5)
          .map((r: any) => ({ property: r.property, lender: r.lender, interest: r.interest, amount: money(r.amountPaid || r.totalDue) }));
        const paid = flat.filter((r: any) => r.status === "PAID" && r.paidInFullAt && r.dueDate);
        const onTimePayments = paid.length
          ? `${Math.round((paid.filter((r: any) => new Date(r.paidInFullAt) <= new Date(r.dueDate)).length / paid.length) * 100)}%`
          : "—";

        setData({
          user: { initials: userInitials, name: userName, memberSince },
          stats: {
            dealsClosed,
            totalBorrowed: totalBorrowed > 0 ? "$" + (totalBorrowed / 1000).toFixed(1) + "K" : "$0",
            onTimePayments,
            activeLoans,
            reportStatus,
          },
          checklist,
          payments: { upcoming, recent },
          alerts: vStatus === "APPROVED" ? [] : [
            { message: d.verifyAlert, actionText: d.verifyAction }
          ]
        });
      } catch (error) {
        console.error("Error fetching dashboard", error);
      }
    }
    fetchDashboard();
  }, [isEs, dict]);

  if (!data) return <div className="p-8 text-ink-3">{dict.dashboardBorrower.loading}</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Columna Principal (Izquierda) */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-ink mb-2">
          {dict.dashboardBorrower.checklist.heroPrefix}<span className="text-brand-purple">{dict.dashboardBorrower.checklist.heroAccent}</span>
        </h1>

        {/* Con trato y entidad completos se oculta toda la tarjeta (checklist, contactos y mascota). El h1 queda. */}
        {!data.checklist.allDone && <ToDo dict={dict} checklist={data.checklist} />}

        {/* Banner estatico: Got a new deal? */}
        <div className="bg-surface border border-rule-strong rounded-xl p-6 flex justify-between items-center shadow-card">
          <div className="w-2/3">
            <h3 className="font-bold text-ink mb-1">{isEs ? "¿Tienes un trato nuevo?" : "Got a new deal?"}</h3>
            <p className="text-sm text-ink-2">{isEs ? "Ingresa la direccion y los numeros. PML los evalua y crea una presentacion para los prestamistas que elijas. Nada se envia sin tu aprobacion." : "Enter the address and the numbers. PML runs them and drafts a pitch for the lenders you pick. Nothing goes out until you approve."}</p>
          </div>
          <Link href="/borrowerDashboard/submit-deal" className="bg-accent text-accent-ink px-4 py-2 rounded-md font-bold text-sm hover:opacity-90 no-underline">
            {isEs ? "Analizar Trato" : "Analyze Deal"}
          </Link>
        </div>
        <PaymentsTable dict={dict} upcoming={data.payments.upcoming} recent={data.payments.recent} />
        
        {/* Footer widgets */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface border border-rule rounded-xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:border-rule-strong transition-colors">
            <div className="flex gap-3 items-center">
              <span className="text-ink-2">🎓</span>
              <div>
                <p className="font-bold text-sm text-ink">{dict.dashboardBorrower.widgets.education.title}</p>
                <p className="text-xs text-ink-2">{dict.dashboardBorrower.widgets.education.sub}</p>
              </div>
            </div>
            <span className="text-ink-3">➔</span>
          </div>
          <div className="bg-surface border border-rule rounded-xl p-4 flex items-center justify-between shadow-sm cursor-pointer hover:border-rule-strong transition-colors">
            <div className="flex gap-3 items-center">
              <span className="text-ink-2">🛡️</span>
              <div>
                <p className="font-bold text-sm text-ink">{dict.dashboardBorrower.widgets.insurance.title}</p>
              </div>
            </div>
            <span className="text-ink-3">➔</span>
          </div>
        </div>
      </div>

      {/* Sidebar (Derecha) */}
      <div className="flex flex-col gap-6 lg:mt-14">
        <BorrowerCard dict={dict} user={data.user} stats={data.stats} />
        <BorrowerWaitingOnYou dict={dict} alerts={data.alerts} />
      </div>
    </div>
  );
}