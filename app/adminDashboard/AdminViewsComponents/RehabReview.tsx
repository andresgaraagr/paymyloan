"use client";

import { useState, useEffect } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { api, ApiError, toList } from "@/app/lib/apiFetch";
import { openDoc } from "@/app/lib/documents";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import type { LoanRequest } from "@/app/types/api";
import { TwoFactorRequiredBanner } from "./TwoFactorRequiredBanner";
import { formatCurrency } from "./utils";

type Row = LoanRequest & { borrowerProfile?: { user?: { name: string; email: string } } };
type Doc = { id: string; originalFileName: string };

export function RehabReview() {
  const { t } = useSite();
  const v = t.dashboardAdmin.views.rehabReview;

  const [rows, setRows] = useState<Row[]>([]);
  const [docs, setDocs] = useState<Record<string, Doc[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [need2fa, setNeed2fa] = useState(false);

  useEffect(() => {
    // ponytail: sin paginación; el back manda primero las sin validar, 100 es su máximo.
    api<unknown>(`${API_ROUTES.admin.loanRequests}?pageSize=100`)
      .then((data) => setRows(toList<Row>(data)))
      .catch((err) => setError(apiErrorMessage(t.apiErrors, err)))
      .finally(() => setIsLoading(false));
  }, [t.apiErrors]);

  const loadDocs = async (id: string) => {
    try {
      const list = toList<Doc>(await api<unknown>(API_ROUTES.documents.byLoanRequest(id)));
      setDocs((prev) => ({ ...prev, [id]: list }));
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
    }
  };

  const verify = async (id: string, verified: boolean) => {
    setBusyId(id);
    setError(null);
    try {
      await api(API_ROUTES.admin.rehabVerification(id), { method: "PATCH", body: JSON.stringify({ verified }) });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, rehabVerified: verified } : r)));
    } catch (err) {
      if (err instanceof ApiError && err.code === "TWO_FACTOR_REQUIRED") setNeed2fa(true);
      else setError(apiErrorMessage(t.apiErrors, err));
    } finally {
      setBusyId(null);
    }
  };

  const choice = (row: Row, value: boolean) => {
    const active = row.rehabVerified === value;
    const color = value ? "border-success text-success" : "border-crit text-crit";
    const fill = value ? "border-success bg-success text-white" : "border-crit bg-crit text-white";
    return (
      <button
        type="button"
        aria-pressed={active}
        disabled={busyId === row.id}
        onClick={() => verify(row.id, value)}
        className={`rounded border px-3 py-1 text-[11px] font-bold disabled:opacity-50 ${active ? fill : color}`}
      >
        {value ? v.correct : v.incorrect}
      </button>
    );
  };

  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-1 text-[22px] font-extrabold text-ink">{v.title}</h1>
      <p className="mb-6 text-[13px] text-ink-3">{v.subtitle}</p>

      {need2fa && <TwoFactorRequiredBanner onEnabled={() => setNeed2fa(false)} />}
      {error && <div role="alert" className="mb-4 rounded-lg bg-crit-soft p-4 text-sm font-medium text-crit">{error}</div>}

      <div className="overflow-hidden rounded-[10px] border border-rule bg-surface shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-2 text-[10px] font-bold uppercase tracking-[0.4px] text-ink-3">
              <tr>
                <th className="px-4 py-3">{v.table.property}</th>
                <th className="px-4 py-3">{v.table.borrower}</th>
                <th className="px-4 py-3">{v.table.rehab}</th>
                <th className="px-4 py-3">{v.table.documents}</th>
                <th className="px-4 py-3 text-right">{v.table.result}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule text-[12px] text-ink-2">
              {isLoading ? (
                <tr><td colSpan={5} className="p-6 text-center text-ink-3">{t.dashboardAdmin.loading}</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-ink-3">{v.empty}</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-bold text-ink">{row.property?.addressLine1 || "N/A"}</td>
                  <td className="px-4 py-3">{row.borrowerProfile?.user?.name || "N/A"}</td>
                  <td className="px-4 py-3 font-bold text-ink">{formatCurrency(Number(row.rehabAmount) || 0)}</td>
                  <td className="px-4 py-3">
                    {!docs[row.id] ? (
                      <button type="button" onClick={() => loadDocs(row.id)} className="font-semibold text-accent hover:underline">{v.viewDocs}</button>
                    ) : docs[row.id].length === 0 ? (
                      <span className="text-ink-3">{v.noDocs}</span>
                    ) : docs[row.id].map((doc) => (
                      <button key={doc.id} type="button" onClick={() => openDoc(doc.id, doc.originalFileName, false)} className="block max-w-[200px] truncate text-accent hover:underline">{doc.originalFileName}</button>
                    ))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {row.rehabVerified === null && <span className="text-[11px] font-bold text-amber">{v.pending}</span>}
                      {choice(row, true)}
                      {choice(row, false)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
