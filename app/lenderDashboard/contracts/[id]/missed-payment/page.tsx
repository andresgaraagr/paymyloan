"use client";

import { api, apiFetch } from "@/app/lib/apiFetch";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { ChevronLeft } from "lucide-react";
import { notify } from "@/app/components/ambos/Toast";
import { formatIsoDate, formatMoney } from "@/app/lib/money";
import type { ScheduleItem } from "@/app/types/api";

export default function LenderMissedPaymentPage() {
  return <LenderMissedPaymentContent />;
}

function LenderMissedPaymentContent() {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const mp = t.missedPayment;
  const params = useParams();
  const contractId = params?.id as string;
  const [contract, setContract] = useState<any>(null);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);

  useEffect(() => {
    if (!contractId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(API_ROUTES.contracts.byId(contractId));
        const json = await res.json();
        if (!cancelled && json.success) setContract(json.data);
      } catch (e) {
        console.error("No se pudo cargar el contrato de la API:", e);
      }
      try {
        const rows = await api<ScheduleItem[]>(API_ROUTES.contracts.schedule(contractId));
        if (!cancelled) setSchedule(Array.isArray(rows) ? rows : []);
      } catch (e) {
        console.error("No se pudo cargar el calendario:", e);
      }
    })();
    return () => { cancelled = true; };
  }, [contractId]);

  const handleAction = (action: string) => {
    notify("warning", t.messages.comingSoon);
    void action;
  };

  const address = contract?.property?.addressLine1 || "Dirección no disponible";

  return (
    <div className="max-w-[760px] animate-in fade-in duration-300 mx-auto py-6 font-sans">
      <Link
        href={`/lenderDashboard/contracts/${contractId}`}
        className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-3 transition-colors hover:text-accent"
      >
        <ChevronLeft size={16} />
        {isEs ? "Volver al contrato" : "Back to contract"}
      </Link>

      <div className="text-[22px] font-[800] text-ink mb-[4px]">
        {isEs ? "Gestión de Atraso" : "Late Payment Management"}
      </div>
      <div className="text-[13px] text-ink-3 mb-[24px]">
        {address} · REF: {contract?.contractNumber || contractId}
      </div>

      <div className="bg-surface border border-amber rounded-[10px] p-[20px_24px] mb-[20px]">
        <div className="text-[14px] font-[700] text-amber mb-[12px]">
          {mp.lenderAction.title}
        </div>
        <div className="flex flex-col gap-[8px]">
          {mp.lenderAction.options.map((opt: any, idx: number) => (
            <div 
              key={idx} 
              onClick={() => handleAction(opt.title)}
              className="p-[12px_16px] border border-rule rounded-[8px] text-[13px] text-ink-2 cursor-pointer hover:border-accent hover:bg-accent-soft hover:text-accent group transition-all"
            >
              <strong className="block font-[700] text-ink mb-[2px] group-hover:text-accent transition-colors">
                {opt.title}
              </strong>
              {opt.desc}
            </div>
          ))}
        </div>
      </div>

      <div className="text-[13px] font-bold text-ink-3 mb-[12px] mt-[4px] uppercase tracking-wider">
        {mp.timeline.title}
      </div>
      <div className="flex flex-col gap-0 mb-[20px]">
        {schedule.length === 0 ? (
          <p className="text-[13px] text-ink-3">{t.messages.comingSoon}</p>
        ) : schedule.map((row) => {
          const late = Number(row.lateFeeAssessed) > 0;
          return (
            <div key={row.id} className="flex gap-[14px] border-b border-rule py-[12px] last:border-0">
              <div className="flex-1">
                <div className="text-[13px] font-[700] text-ink">{formatIsoDate(row.dueDate, lang)} · {row.status}</div>
                <div className="text-[12px] text-ink-2 mt-[4px]">
                  {formatMoney(row.totalDue)}
                  {late ? ` · ${formatMoney(row.lateFeeAssessed)}` : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}