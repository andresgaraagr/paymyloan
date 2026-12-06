"use client";

import { useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch } from "@/app/lib/apiFetch";

const money = (v: unknown) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(v) || 0);
const day = (d?: string) => (d ? new Date(d).toISOString().split("T")[0] : "N/A");
const today = () => new Date().toISOString().split("T")[0];
const PAYABLE = ["PENDING", "PARTIALLY_PAID", "LATE", "DELINQUENT"];
const inputCls = "w-full rounded-md border border-[#e6ebf1] bg-white px-3 py-2 text-sm outline-none focus:border-[#635bff]";

// Centro de pagos del admin: no hay proveedor de pagos entre lender y borrower, asi que
// el admin registra los pagos a mano (como el lender) y puede condonar la mora cuando
// el atraso fue del lender al cargarlo.
export default function AdminPaymentsPage() {
  const { lang } = useSite();
  const isEs = lang === "es";

  const [contracts, setContracts] = useState<any[]>([]);
  const [contractId, setContractId] = useState("");
  const [schedule, setSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<any>(null); // cuota seleccionada para el modal
  const [form, setForm] = useState({ amount: "", method: "WIRE", date: today(), notes: "", waive: false });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // ponytail: primeros 100 contratos (maximo del backend); paginar o buscar si hay mas.
  useEffect(() => {
    apiFetch(`${API_ROUTES.contracts.base}?pageSize=100`)
      .then((r) => r.json())
      .then((j) => {
        const active = (j.data?.items ?? []).filter((c: any) => c.status === "ACTIVE" || c.status === "DELINQUENT");
        setContracts(active);
        if (active[0]) setContractId(active[0].id);
      })
      .catch(() => setMsg({ ok: false, text: isEs ? "Error al cargar contratos" : "Error loading contracts" }))
      .finally(() => setLoading(false));
  }, [isEs]);

  const loadSchedule = (id: string) =>
    apiFetch(API_ROUTES.contracts.schedule(id))
      .then((r) => r.json())
      .then((j) => setSchedule(j.success ? j.data || [] : []))
      .catch(() => setSchedule([]));

  useEffect(() => {
    if (contractId) loadSchedule(contractId);
  }, [contractId]);

  const contract = contracts.find((c) => c.id === contractId);
  const lateFee = (r: any) => Number(r?.lateFeeAssessed || 0);
  // Monto sugerido: lo que falta de la cuota + la mora, salvo que se condone.
  const suggested = (r: any, waive: boolean) =>
    Math.max(0, Number(r.totalDue) - Number(r.amountPaid || 0) + (waive ? 0 : lateFee(r))).toFixed(2);

  const openModal = (r: any) => {
    setRow(r);
    setMsg(null);
    setForm({ amount: suggested(r, false), method: "WIRE", date: today(), notes: "", waive: false });
  };

  const submit = async () => {
    setSaving(true);
    try {
      const res = await apiFetch(API_ROUTES.contracts.paymentsManual(contractId), {
        method: "POST",
        body: JSON.stringify({
          amount: Number(form.amount),
          method: form.method,
          occurredAt: new Date(`${form.date}T12:00:00Z`).toISOString(),
          notes: form.notes || undefined,
          waiveLateFee: form.waive || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error?.message || "Error");
      setRow(null);
      setMsg({ ok: true, text: isEs ? "Pago registrado" : "Payment registered" });
      await loadSchedule(contractId);
    } catch (e: any) {
      setMsg({ ok: false, text: e.message || (isEs ? "Error al registrar el pago" : "Error registering payment") });
    } finally {
      setSaving(false);
    }
  };

  const th = "border-b border-[#e6ebf1] bg-[#f6f9fc] p-[10px_16px] text-[10px] font-[700] uppercase tracking-[0.5px] text-[#aab7c4]";
  const td = "p-[11px_16px] text-[13px] text-[#425466]";

  if (loading) return <div className="p-10 text-center text-[#8898aa]">{isEs ? "Cargando..." : "Loading..."}</div>;

  return (
    <div className="animate-in fade-in duration-300">
      <div className="mb-[2px] text-[20px] font-[800] tracking-[-0.3px] text-[#0a2540]">{isEs ? "Centro de pagos" : "Payment center"}</div>
      <div className="mb-[20px] text-[13px] text-[#8898aa]">
        {isEs
          ? "Registra pagos en cualquier contrato activo. Usa la fecha real del pago y, si el lender tardó en cargarlo, condona la mora."
          : "Record payments on any active contract. Use the real payment date and, if the lender was late posting it, waive the late fee."}
      </div>

      {msg && (
        <div className={`mb-4 rounded-md px-4 py-2 text-[13px] font-[600] ${msg.ok ? "bg-[#e8f5e9] text-[#2e7d32]" : "bg-[#fef2f2] text-[#dc2626]"}`}>{msg.text}</div>
      )}

      {contracts.length === 0 ? (
        <div className="rounded-[10px] border border-[#e6ebf1] bg-white p-[40px] text-center text-[#8898aa]">
          {isEs ? "No hay contratos activos." : "No active contracts."}
        </div>
      ) : (
        <>
          <select value={contractId} onChange={(e) => setContractId(e.target.value)} className={`${inputCls} mb-4 max-w-xl`}>
            {contracts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.property?.addressLine1 || c.id} — {money(c.currentTerms?.principalAmount)} — {c.status}
              </option>
            ))}
          </select>

          <div className="overflow-x-auto rounded-[10px] border border-[#e6ebf1] bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className={th}>#</th>
                  <th className={th}>{isEs ? "Vencimiento" : "Due date"}</th>
                  <th className={th}>{isEs ? "Monto" : "Amount"}</th>
                  <th className={th}>{isEs ? "Pagado" : "Paid"}</th>
                  <th className={th}>{isEs ? "Mora" : "Late fee"}</th>
                  <th className={th}>{isEs ? "Estado" : "Status"}</th>
                  <th className={th}></th>
                </tr>
              </thead>
              <tbody>
                {schedule.length === 0 ? (
                  <tr><td colSpan={7} className="p-4 text-center text-[13px] text-[#8898aa]">{isEs ? "Sin cuotas." : "No installments."}</td></tr>
                ) : schedule.map((r) => (
                  <tr key={r.id} className="border-b border-[#f6f9fc]">
                    <td className={td}>{r.sequenceNumber}</td>
                    <td className={td}>{day(r.dueDate)}</td>
                    <td className={`${td} font-[700] text-[#0a2540]`}>{money(r.totalDue)}</td>
                    <td className={td}>{money(r.amountPaid)}</td>
                    <td className={`${td} ${lateFee(r) > 0 ? "font-[700] text-[#dc2626]" : ""}`}>{money(lateFee(r))}</td>
                    <td className={td}>{r.status}</td>
                    <td className={td}>
                      {PAYABLE.includes((r.status || "").toUpperCase()) && (
                        <button onClick={() => openModal(r)} className="rounded border border-[#e6ebf1] px-2 py-1 text-[11px] font-bold text-[#635bff] hover:bg-[#f0efff]">
                          {isEs ? "Registrar pago" : "Record payment"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {row && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a2540]/50 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-1 text-lg font-bold text-[#0a2540]">{isEs ? "Registrar pago" : "Record payment"}</h3>
            <p className="mb-4 text-sm text-[#8898aa]">
              {contract?.property?.addressLine1} — {isEs ? "Cuota" : "Installment"} #{row.sequenceNumber}
              {lateFee(row) > 0 && ` — ${isEs ? "Mora" : "Late fee"} ${money(lateFee(row))}`}
            </p>

            <label className="mb-1 block text-xs font-bold uppercase text-[#8898aa]">{isEs ? "Monto" : "Amount"}</label>
            <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={`${inputCls} mb-3`} />

            <label className="mb-1 block text-xs font-bold uppercase text-[#8898aa]">{isEs ? "Método" : "Method"}</label>
            <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className={`${inputCls} mb-3`}>
              <option value="WIRE">Wire Transfer</option>
              <option value="CHECK">Check</option>
              <option value="MANUAL">Cash</option>
            </select>

            <label className="mb-1 block text-xs font-bold uppercase text-[#8898aa]">{isEs ? "Fecha real del pago" : "Actual payment date"}</label>
            <input type="date" max={today()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`${inputCls} mb-3`} />

            <label className="mb-1 block text-xs font-bold uppercase text-[#8898aa]">{isEs ? "Notas" : "Notes"}</label>
            <input value={form.notes} maxLength={1000} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${inputCls} mb-3`} />

            <label className="mb-4 flex cursor-pointer items-start gap-2 rounded-md bg-[#f0efff] p-3 text-[12px] text-[#425466]">
              <input
                type="checkbox"
                checked={form.waive}
                onChange={(e) => setForm({ ...form, waive: e.target.checked, amount: suggested(row, e.target.checked) })}
                className="mt-[2px]"
              />
              <span>
                <b>{isEs ? "Exonerar mora" : "Waive late fee"}</b>
                <br />
                {isEs ? "El lender tardó en cargar el pago; no se cobra la mora pendiente." : "The lender was late posting this payment; the pending late fee is not charged."}
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <button onClick={() => setRow(null)} className="rounded-md border border-[#e6ebf1] px-4 py-2 text-sm font-semibold text-[#425466] hover:bg-[#f6f9fc]">
                {isEs ? "Cancelar" : "Cancel"}
              </button>
              <button onClick={submit} disabled={saving || !Number(form.amount)} className="rounded-md bg-[#635bff] px-4 py-2 text-sm font-bold text-white hover:bg-[#524ddb] disabled:opacity-50">
                {saving ? (isEs ? "Procesando..." : "Processing...") : isEs ? "Confirmar pago" : "Confirm payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
