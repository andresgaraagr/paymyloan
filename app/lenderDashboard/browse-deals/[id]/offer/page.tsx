"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";
import OfferWorkspace, { type OfferDealInput } from "@/app/components/lender/OfferWorkspace";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default function LenderOfferPage() {
  const params = useParams();
  const { t } = useSite();
  const [deal, setDeal] = useState<OfferDealInput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = String(params.id ?? "");
    if (!id) return;
    const token = localStorage.getItem("accessToken") || "";
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`${BASE_URL}/api/marketplace/loan-requests/${id}`, { headers }).then((r) => r.json()),
      fetch(`${BASE_URL}/api/lenders/me`, { headers }).then((r) => r.json()).catch(() => null),
    ]).then(([dealJson, lenderJson]) => {
      if (!dealJson?.success || !dealJson.data) {
        setError(apiErrorText(apiErrorFromBody(dealJson, 0, t.marketplace.errorFetch)));
        return;
      }
      const d = dealJson.data;
      const companies = (lenderJson?.data?.lenderCompanies ?? []).map((c: { id: string; companyName?: string; name?: string; status?: string }) => ({
        id: c.id,
        name: c.companyName || c.name || c.id,
        status: c.status,
      }));
      setDeal({
        id: d.id,
        purchase: num(d.purchasePrice),
        rehab: num(d.rehabAmount),
        requested: num(d.totalLoanAmountRequested),
        closingBudget: num(d.closingCosts ?? d.estimatedClosingCosts),
        city: d.property?.city ?? null,
        state: d.property?.state ?? null,
        companies,
      });
    }).catch(() => setError(t.marketplace.errorNetwork));
  }, [params.id, t.marketplace.errorFetch, t.marketplace.errorNetwork]);

  if (error) return <p className="p-6 text-[14px] text-crit">{error}</p>;
  if (!deal) return <p className="p-6 text-[14px] text-ink-3">{t.marketplace.loading}</p>;
  return <OfferWorkspace deal={deal} />;
}
