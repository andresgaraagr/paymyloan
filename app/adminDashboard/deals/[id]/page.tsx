"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import DocumentVault from "@/app/components/ambos/DocumentVault";
import { api, toList } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiErrorText } from "@/app/lib/liveCopy";
import type { ScheduleItem } from "@/app/types/api";

type Money = number | string;

interface ContractData {
  id: string;
  contractNumber: string;
  status: string;
  loanStartDate: string | null;
  property: { addressLine1: string; city: string; state: string; postalCode?: string; propertyType: string };
  currentTerms?: {
    principalAmount: Money;
    interestRate: Money;
    amortizationTermMonths: number;
    structure: string;
    calculatedMonthlyPayment: Money | null;
    firstPaymentDate: string;
    maturityDate?: string;
    paymentDueDay: number;
    status: string;
    feeItems: { id: string; label: string | null; code: string; computedAmount: Money }[];
  };
  lenderCompany?: { companyName: string; contactEmail: string | null; contactPhone: string | null };
  borrowers?: { isPrimary: boolean; borrowerProfile?: { user?: { name: string } } }[];
  loanRequest?: { id: string } | null;
}

function Card({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  return (
    <div className="rounded-xl border border-rule bg-surface p-6">
      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-accent">{title}</h2>
      <dl className="flex flex-col gap-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-rule pb-2 last:border-0">
            <dt className="text-ink-3">{label}</dt>
            <dd className="text-right font-bold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function AdminDealPage() {
  const contractId = useParams().id as string;
  const { t, lang } = useSite();
  const cd = t.contractDetail;
  const es = lang === "es";

  const [contract, setContract] = useState<ContractData | null>(null);
  const [payments, setPayments] = useState<ScheduleItem[]>([]);
  const [error, setError] = useState("");
  const [signed, setSigned] = useState<string[]>([]);

  // El back activa el contrato al quedar las 3 casillas firmadas: se vuelve a pedir.
  useEffect(() => {
    api<ContractData>(API_ROUTES.contracts.byId(contractId)).then(setContract, (e) => setError(apiErrorText(e)));
    api<unknown>(API_ROUTES.contracts.schedule(contractId)).then((d) => setPayments(toList<ScheduleItem>(d)), () => {});
  }, [contractId, signed.length]);

  if (error) return <p className="text-sm font-bold text-crit">{error}</p>;
  if (!contract) return <p className="text-sm text-ink-3">{cd.loading}</p>;

  const terms = contract.currentTerms;
  const money = (v: Money | null | undefined) => (v == null ? "N/D" : Number(v).toLocaleString("en-US", { style: "currency", currency: "USD" }));
  const date = (v: string | null | undefined) =>
    v ? new Date(v).toLocaleDateString(es ? "es-MX" : "en-US", { dateStyle: "medium", timeZone: "UTC" }) : "N/D";
  const { property, lenderCompany } = contract;
  const issued = ["PENDING_ACCEPTANCE", "ACCEPTED"].includes(terms?.status ?? "");

  return (
    <div className="animate-in fade-in duration-300">
      <Link href="/adminDashboard/deals" className="mb-6 inline-block text-xs font-bold uppercase tracking-wide text-ink-3 hover:text-accent">
        &larr; {cd.back}
      </Link>
      <h1 className="text-[22px] font-extrabold text-ink">{property.addressLine1}</h1>
      <p className="mb-6 text-[13px] text-ink-3">
        {contract.contractNumber} &middot; {contract.status} &middot; {property.city}, {property.state} {property.postalCode}
      </p>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          title={cd.parties}
          rows={[
            [cd.labels.lender, lenderCompany?.companyName ?? "N/D"],
            [es ? "Contacto" : "Contact", [lenderCompany?.contactEmail, lenderCompany?.contactPhone].filter(Boolean).join(" · ") || "N/D"],
            [cd.labels.borrower, contract.borrowers?.map((b) => b.borrowerProfile?.user?.name).filter(Boolean).join(", ") || "N/D"],
            [es ? "Tipo de propiedad" : "Property type", property.propertyType.replace(/_/g, " ")],
          ]}
        />
        <Card
          title={cd.financials}
          rows={[
            [cd.labels.amount, money(terms?.principalAmount)],
            [cd.labels.interest, terms ? `${Number(terms.interestRate)}%` : "N/D"],
            [cd.labels.term, terms ? `${terms.amortizationTermMonths} ${cd.months}` : "N/D"],
            [cd.labels.loanType, terms?.structure.replace(/_/g, " ") ?? "N/D"],
            [cd.labels.rent, money(terms?.calculatedMonthlyPayment)],
            [es ? "Inicio" : "Start", date(contract.loanStartDate)],
            [es ? "Primer pago" : "First payment", date(terms?.firstPaymentDate)],
            [es ? "Vencimiento" : "Maturity", date(terms?.maturityDate)],
            [es ? "Estado de los términos" : "Terms status", terms?.status ?? "N/D"],
          ]}
        />
        {!!terms?.feeItems.length && (
          <Card title={es ? "Tarifas al cierre" : "Closing fees"} rows={terms.feeItems.map((fee) => [fee.label || fee.code, money(fee.computedAmount)])} />
        )}
      </div>

      <DocumentVault
        contractId={contract.id}
        loanRequestId={contract.loanRequest?.id}
        canConfirm
        canSend={false}
        letterLocked={!["DRAFT", "PENDING_ACCEPTANCE"].includes(contract.status)}
        letterHref={issued ? `/adminDashboard/deals/${contract.id}/commitment-doc` : undefined}
        onSigned={setSigned}
      />

      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-ink-3">{cd.breakdownTitle}</h2>
      <div className="overflow-x-auto rounded-xl border border-rule bg-surface">
        <table className="w-full min-w-[600px] text-left text-[13px]">
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              {[cd.table.date, cd.table.status, cd.table.totalOwed, cd.table.principal, cd.table.interest, cd.table.balance].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-ink-2">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">{date(p.dueDate)}</td>
                <td className="px-4 py-3">{p.status}</td>
                <td className="px-4 py-3 font-bold text-ink">{money(p.totalDue)}</td>
                <td className="px-4 py-3">{money(p.principalDue)}</td>
                <td className="px-4 py-3">{money(p.interestDue)}</td>
                <td className="px-4 py-3">{money(p.projectedRemainingBalance)}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-ink-3">{es ? "Sin pagos: el calendario se genera al activar el contrato." : "No payments: the schedule is generated when the contract becomes active."}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
