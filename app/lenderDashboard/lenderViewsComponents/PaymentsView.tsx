"use client";
import { useState, useEffect } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import RegisterManualPayment from "./payments/RegisterManualPayment";
import { notify } from "@/app/components/ambos/Toast";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function PaymentsTools({ contracts }: { contracts: { id: string; property?: { addressLine1?: string }; contractNumber?: string }[] }) {
  const { t } = useSite();
  const p = t.uiV13.payments;
  const [tab, setTab] = useState<"scheduled" | "payoff" | "settled">("scheduled");
  const [note, setNote] = useState<string | null>(null);
  const exportCsv = () => {
    if (!contracts.length) {
      setNote(p.csvEmpty);
      return;
    }
    const rows = ["id,reference", ...contracts.map((c) => `${c.id},${(c.contractNumber || c.property?.addressLine1 || "").replaceAll(",", " ")}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="mb-4">
      <p className="mb-2 text-[12px] text-ink-3">{p.byBank}. {p.bankMissing}</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {(["scheduled", "payoff", "settled"] as const).map((key) => (
          <button key={key} type="button" onClick={() => setTab(key)} className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${tab === key ? "bg-accent text-white" : "border border-rule text-ink-2"}`}>
            {p.tabs[key]}
          </button>
        ))}
        <button type="button" onClick={exportCsv} className="rounded-full border border-rule px-3 py-1.5 text-[12px] font-bold text-ink">{p.csv}</button>
      </div>
      {tab !== "scheduled" && <p className="mb-3 text-[13px] text-ink-3">{p.tabEmpty}</p>}
      {note && <p className="mb-3 text-[13px] text-amber">{note}</p>}
    </div>
  );
}

export default function PaymentsView() {
  const { t, lang } = useSite();
  const isEs = lang === "es";

  const [contracts, setContracts] = useState<any[]>([]);
  // activeLoanId ahora puede ser "ALL" para mostrar todos los pagos
  const [activeLoanId, setActiveLoanId] = useState<string | "ALL">("ALL");

  // Almacenamos los schedules y balances por contractId
  const [schedules, setSchedules] = useState<Record<string, any[]>>({});
  const [balances, setBalances] = useState<Record<string, any>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);

  // Estados para el Modal de Registro de Pagos extraido a componente
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  // Fecha esperada para el calculo de liquidacion
  const [payoffDate, setPayoffDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // 1. Obtener los contratos activos del prestamista
  useEffect(() => {
    async function fetchContracts() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const res = await fetch(`${BASE_URL}/api/contracts`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        
        if (json.success && json.data?.items) {
          // Filtrar solo los activos o en mora
          const activeDeals = json.data.items.filter((c: any) => 
            c.status === "ACTIVE" || c.status === "DELINQUENT"
          );
          setContracts(activeDeals);
        }
      } catch (err) {
        console.error("Error fetching contracts:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchContracts();
  }, []);

  // 2. Obtener calendarios y saldos para TODOS los contratos activos
  const fetchAllDetails = async () => {
    if (contracts.length === 0) return;
    setIsDataLoading(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const headers = { Authorization: `Bearer ${token}` };

      const schedulePromises = contracts.map(c => fetch(`${BASE_URL}/api/contracts/${c.id}/schedule`, { headers }).then(r => r.json()));
      const balancePromises = contracts.map(c => fetch(`${BASE_URL}/api/contracts/${c.id}/balance`, { headers }).then(r => r.json()));

      const scheduleResults = await Promise.all(schedulePromises);
      const balanceResults = await Promise.all(balancePromises);

      const newSchedules: Record<string, any[]> = {};
      const newBalances: Record<string, any> = {};

      contracts.forEach((c, idx) => {
        if (scheduleResults[idx].success) newSchedules[c.id] = scheduleResults[idx].data || [];
        if (balanceResults[idx].success) newBalances[c.id] = balanceResults[idx].data;
      });

      setSchedules(newSchedules);
      setBalances(newBalances);
    } catch (err) {
      console.error("Error fetching loan details:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDetails();
  }, [contracts]);

  // Preparar el arreglo consolidado o filtrado de pagos para la tabla
  let displaySchedule: any[] = [];
  if (activeLoanId === "ALL") {
    displaySchedule = Object.entries(schedules).flatMap(([cId, sched]) => {
      const contract = contracts.find(c => c.id === cId);
      return sched.map(row => ({ ...row, contract }));
    });
    // Ordenar por fecha de vencimiento
    displaySchedule.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  } else {
    const contract = contracts.find(c => c.id === activeLoanId);
    displaySchedule = (schedules[activeLoanId] || []).map(row => ({ ...row, contract }));
  }

  // Agrupar estadisticas superiores
  let totalPrincipal = 0;
  let totalMonthly = 0;
  let totalPerDiem = 0;

  if (activeLoanId === "ALL") {
    contracts.forEach(c => {
      const b = balances[c.id];
      const t = c.currentTerms;
      if (b && t) {
        const p = Number(b.principalBalance || t.principalAmount);
        totalPrincipal += p;
        totalMonthly += Number(t.calculatedMonthlyPayment || 0);
        totalPerDiem += (p * (Number(t.interestRate) / 100)) / 360;
      }
    });
  } else {
    const t = contracts.find(c => c.id === activeLoanId)?.currentTerms;
    const b = balances[activeLoanId];
    if (b && t) {
       const p = Number(b.principalBalance || t.principalAmount);
       totalPrincipal = p;
       totalMonthly = Number(t.calculatedMonthlyPayment || 0);
       totalPerDiem = (p * (Number(t.interestRate) / 100)) / 360;
    }
  }

  // Formateadores
  const formatCurrency = (val?: number | string) => 
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val || 0));
    
  const formatShortDate = (dateStr?: string) => {
    if (!dateStr) return "N/D";
    const cleanDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const d = new Date(`${cleanDate}T00:00:00`);
    return d.toLocaleDateString(isEs ? "es-MX" : "en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const getStatusStyle = (status: string) => {
    const s = status?.toLowerCase() || '';
    if (s === 'paid' || s === 'succeeded') return "bg-success-soft text-success";
    if (s === 'late' || s === 'delinquent') return "bg-crit-soft text-crit";
    if (s === 'pending') return "bg-accent-soft text-accent";
    return "bg-bg text-ink-3";
  };

  // Manejo del Modal de Pagos
  const openPaymentModal = (row: any) => {
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  // Calculo de liquidacion (solo aplicable a un contrato individual)
  const currentContract = activeLoanId !== "ALL" ? contracts.find(c => c.id === activeLoanId) : null;
  const currentTerms = currentContract?.currentTerms;
  const balance = activeLoanId !== "ALL" ? balances[activeLoanId] : null;

  const calculatePayoff = () => {
    if (!balance || !currentTerms) return { days: 0, perDiem: 0, interestAccrued: 0, total: 0, principal: 0 };
    const principal = Number(balance.principalBalance || currentTerms.principalAmount);
    const rate = Number(currentTerms.interestRate);
    const perDiem = (principal * (rate / 100)) / 360;
    
    const start = new Date(balance.asOf || new Date().toISOString());
    const end = new Date(`${payoffDate}T00:00:00`);
    const days = isNaN(end.getTime()) ? 0 : Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000));
    
    const baseInterest = Number(balance.accruedInterestNotYetBilled || 0);
    const futureInterest = perDiem * days;
    const interestAccrued = baseInterest + futureInterest;
    const total = principal + interestAccrued;
    
    return { days, perDiem, interestAccrued, total, principal };
  };

  const calc = calculatePayoff();

  if (isLoading) {
    return <div className="p-10 text-center text-ink-3">Cargando calendario de pagos...</div>;
  }

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-[2px] text-[20px] font-[800] tracking-[-0.3px] text-ink">
        {isEs ? "Calendario de pagos" : "Payment schedule"}
      </div>
      <div className="mb-[24px] text-[13px] text-ink-3">
        {isEs ? "Gestiona y revisa los calendarios de pago para tus contratos activos." : "Manage and review payment schedules for your active contracts."}
      </div>
      <PaymentsTools contracts={contracts} />

      {contracts.length === 0 ? (
        <div className="rounded-[10px] border border-rule bg-surface p-[40px] text-center text-ink-3">
          {isEs ? "No tienes prestamos activos." : "No active loans found."}
        </div>
      ) : (
        <>
          {/* Selector de filtro de contrato */}
          <div className="mb-[24px] flex flex-wrap gap-[8px]">
            <button 
              onClick={() => setActiveLoanId("ALL")}
              className={`cursor-pointer rounded-[7px] border-[1.5px] px-[16px] py-[8px] font-sans text-[12px] font-[600] transition-colors ${
                activeLoanId === "ALL" 
                  ? "border-accent bg-accent-soft text-accent" 
                  : "border-rule bg-surface text-ink-2 hover:bg-bg"
              }`}
            >
              {isEs ? "Todos los contratos" : "All contracts"}
            </button>
            {contracts.map(contract => {
              const terms = contract.currentTerms;
              const title = `${contract.property?.addressLine1} - ${formatCurrency(terms?.principalAmount)}`;
              return (
                <button 
                  key={contract.id}
                  onClick={() => setActiveLoanId(contract.id)}
                  className={`cursor-pointer rounded-[7px] border-[1.5px] px-[16px] py-[8px] font-sans text-[12px] font-[600] transition-colors ${
                    activeLoanId === contract.id 
                      ? "border-accent bg-accent-soft text-accent" 
                      : "border-rule bg-surface text-ink-2 hover:bg-bg"
                  }`}
                >
                  {title}
                </button>
              );
            })}
          </div>

          {/* Fila de Estadisticas Superiores (Agregadas o individuales) */}
          <div className="mb-[24px] grid grid-cols-2 gap-[12px] md:grid-cols-4">
            <div className="rounded-[10px] border border-rule bg-surface p-[14px_16px]">
              <div className="mb-[4px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Capital Restante" : "Principal Balance"}</div>
              <div className="text-[18px] font-[800] text-ink">{formatCurrency(totalPrincipal)}</div>
            </div>
            <div className="rounded-[10px] border border-rule bg-surface p-[14px_16px]">
              <div className="mb-[4px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Pago mensual" : "Monthly payment"}</div>
              <div className="text-[18px] font-[800] text-accent">{formatCurrency(totalMonthly)}</div>
              <div className="mt-[2px] text-[10px] text-ink-3">{isEs ? "Solo interes" : "Interest only"}</div>
            </div>
            <div className="rounded-[10px] border border-rule bg-surface p-[14px_16px]">
              <div className="mb-[4px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">Per diem</div>
              <div className="text-[18px] font-[800] text-ink">{formatCurrency(totalPerDiem)}</div>
              <div className="mt-[2px] text-[10px] text-ink-3">{isEs ? "Ano de 360 dias" : "360-day year"}</div>
            </div>
            <div className="rounded-[10px] border border-rule bg-surface p-[14px_16px]">
              <div className="mb-[4px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Fecha vencimiento" : "Maturity date"}</div>
              <div className="text-[18px] font-[800] text-amber">
                {activeLoanId === "ALL" ? (isEs ? "Varios" : "Multiple") : formatShortDate(currentTerms?.maturityDate)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-[16px] lg:grid-cols-[1fr_320px]">
            {/* Columna Izquierda: Tabla */}
            <div className="overflow-hidden rounded-[10px] border border-rule bg-surface">
              <div className="border-b border-rule p-[14px_20px]">
                <div className="text-[13px] font-[700] text-ink">{isEs ? "Calendario completo" : "Full schedule"}</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">#</th>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Propiedad" : "Property"}</th>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Vencimiento" : "Due date"}</th>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Monto" : "Amount"}</th>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Estado" : "Status"}</th>
                      <th className="border-b border-rule bg-bg p-[10px_20px] text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Acción" : "Action"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isDataLoading ? (
                      <tr><td colSpan={6} className="p-4 text-center text-[13px] text-ink-3">Cargando cuotas...</td></tr>
                    ) : displaySchedule.length === 0 ? (
                      <tr><td colSpan={6} className="p-4 text-center text-[13px] text-ink-3">No hay cuotas programadas.</td></tr>
                    ) : (
                      displaySchedule.map((row: any) => {
                        const isPayable = ["PENDING", "PARTIALLY_PAID", "LATE", "DELINQUENT"].includes((row.status || "").toUpperCase());
                        
                        return (
                          <tr key={`${row.contract?.id}-${row.id}`} className="cursor-pointer border-b border-bg transition-colors hover:bg-surface-2">
                            <td className="p-[11px_20px] text-[13px] text-ink-2">{row.sequenceNumber}</td>
                            <td className="p-[11px_20px] text-[13px] text-ink-2">{row.contract?.property?.addressLine1 || "N/A"}</td>
                            <td className="p-[11px_20px] text-[13px] text-ink-2">{formatShortDate(row.dueDate)}</td>
                            <td className={`p-[11px_20px] text-[13px] font-[700] ${row.dueSoon ? "text-accent" : "text-ink"}`}>{formatCurrency(row.totalDue)}</td>
                            <td className="p-[11px_20px] text-[13px]">
                              <span className={`inline-block rounded-[8px] px-[9px] py-[3px] text-[10px] font-[700] uppercase ${getStatusStyle(row.status)}`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="p-[11px_20px] text-[13px]">
                              {isPayable && (
                                <button 
                                  onClick={() => openPaymentModal(row)}
                                  className="rounded border border-rule px-2 py-1 text-[11px] font-bold text-accent hover:bg-accent-soft transition-colors"
                                >
                                  {isEs ? "Registrar Pago" : "Mark Paid"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                    
                    {/* Fila de Vencimiento (Maturity) si se selecciono un solo contrato */}
                    {activeLoanId !== "ALL" && currentTerms && (
                      <tr className="bg-accent-soft">
                        <td colSpan={3} className="p-[11px_20px] text-[13px] font-[700] text-accent">
                          {isEs ? "Vencimiento Final" : "Maturity"} &middot; {formatShortDate(currentTerms.maturityDate)}
                        </td>
                        <td className="p-[11px_20px] text-[13px] font-[700] text-accent">
                          {formatCurrency(calc.principal)}
                        </td>
                        <td colSpan={2} className="p-[11px_20px] text-[12px] font-[700] text-accent uppercase">
                          {isEs ? "Capital pendiente" : "Principal due"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Columna Derecha: Calculadora Payoff */}
            <div>
              <div className="sticky top-[68px] rounded-[10px] border border-rule bg-surface p-[20px]">
                <div className="mb-[14px] text-[13px] font-[800] text-ink">{isEs ? "Calculadora de liquidación" : "Payoff calculator"}</div>
                
                {activeLoanId === "ALL" ? (
                  <div className="text-[12px] text-ink-3 py-4 text-center">
                    {isEs ? "Selecciona un contrato específico para calcular la liquidación." : "Select a specific contract to calculate payoff."}
                  </div>
                ) : (
                  <>
                    <label className="mb-[4px] block text-[11px] font-[600] text-ink-2">{isEs ? "Fecha de corte (Good-through)" : "Good-through date"}</label>
                    <input 
                      type="date" 
                      value={payoffDate}
                      onChange={(e) => setPayoffDate(e.target.value)}
                      className="mb-[14px] w-full rounded-[6px] border border-rule bg-surface p-[8px_12px] font-sans text-[13px] text-ink outline-none transition-colors focus:border-accent"
                    />
                    
                    <div className="mb-[14px] rounded-[8px] bg-accent-soft p-[14px]">
                      <div className="flex justify-between border-b border-[#e0deff] py-[4px] text-[12px]">
                        <span className="text-ink-3">{isEs ? "Capital" : "Principal"}</span>
                        <span className="font-[700] text-ink">{formatCurrency(calc.principal)}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e0deff] py-[4px] text-[12px]">
                        <span className="text-ink-3">{isEs ? "Interés a la fecha" : "Interest through date"}</span>
                        <span className="font-[700] text-ink">{formatCurrency(calc.interestAccrued)}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e0deff] py-[4px] text-[12px]">
                        <span className="text-ink-3">Per diem ({formatCurrency(calc.perDiem)}/day)</span>
                        <span className="font-[700] text-ink">{formatCurrency(calc.perDiem)}</span>
                      </div>
                      
                      <div className="mt-[10px] flex justify-between border-t-[2px] border-accent pt-[10px]">
                        <span className="text-[13px] font-[700] text-ink">{isEs ? "Total de liquidación" : "Payoff total"}</span>
                        <span className="text-[16px] font-[800] text-accent">{formatCurrency(calc.total)}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => notify("success", t.forms.toasts.payoffLetterQueued)}
                      className="w-full cursor-pointer rounded-[6px] border-none bg-brand-dark p-[10px] font-sans text-[13px] font-[700] text-white transition-opacity hover:opacity-90"
                    >
                      {isEs ? "Generar carta de liquidación" : "Generate payoff letter"}
                    </button>
                    <div className="mt-[8px] text-center text-[11px] text-ink-3">
                      {isEs ? "Estándar de año de 360 días" : "360-day year standard"} &middot; {formatCurrency(calc.principal)} &middot; {currentTerms?.interestRate}% &middot; 360
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal para Registrar Pago */}
      <RegisterManualPayment 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedRow={selectedRow}
        onSuccess={fetchAllDetails}
      />
    </div>
  );
}