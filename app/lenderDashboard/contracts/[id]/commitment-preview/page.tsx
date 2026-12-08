"use client";

// Vista previa de la carta compromiso (pantalla 08, v1.4). Sin enlace en menus y con
// noindex (layout.tsx). Usa GET /api/contracts/:id, el mismo endpoint que commitment-doc;
// no hay endpoints nuevos ni escrituras.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { API_ROUTES } from "@/app/lib/endpoints";
import { apiFetch } from "@/app/lib/apiFetch";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";
import { useSite } from "@/app/components/layout/SiteShell";
import CommitmentLetterPreview, { type LetterPreviewData } from "@/app/lenderDashboard/lenderViewsComponents/CommitmentLetterPreview";

interface PreviewContract {
  contractNumber?: string;
  loanStartDate?: string | null;
  lenderCompany?: { companyName?: string | null; contactEmail?: string | null; contactPhone?: string | null } | null;
  property?: { addressLine1?: string; city?: string; state?: string; postalCode?: string } | null;
  currentTerms?: {
    status?: string;
    principalAmount?: number | string | null;
    interestRate?: number | string | null;
    amortizationTermMonths?: number | null;
    feeItems?: { code?: string; amountType?: string; amountValue?: number | string | null; computedAmount?: number | string | null }[];
  } | null;
  borrowers?: { isPrimary?: boolean; borrowerProfile?: { user?: { name?: string | null } } }[];
}

const num = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function toLetterData(c: PreviewContract): LetterPreviewData {
  const terms = c.currentTerms ?? null;
  const principal = num(terms?.principalAmount);
  const pointsFee = terms?.feeItems?.find((f) => f.code === "ORIGINATION_POINTS");
  const pointsAmount = num(pointsFee?.computedAmount);
  const pointsPercent =
    pointsFee?.amountType === "PERCENTAGE"
      ? num(pointsFee.amountValue)
      : pointsAmount != null && principal
        ? Math.round((pointsAmount / principal) * 10000) / 100
        : null;
  const primary = c.borrowers?.find((b) => b.isPrimary) ?? c.borrowers?.[0];
  const p = c.property;
  const address = p ? [p.addressLine1, p.city, [p.state, p.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "";
  const contact = [c.lenderCompany?.contactEmail, c.lenderCompany?.contactPhone].filter(Boolean).join(" · ");
  return {
    lenderName: c.lenderCompany?.companyName || null,
    lenderContact: contact || null,
    reference: c.contractNumber || null,
    // Igual que la firma del borrower en commitment-doc: aceptado = terminos ACCEPTED.
    accepted: terms?.status === "ACCEPTED",
    borrowerName: primary?.borrowerProfile?.user?.name || null,
    propertyAddress: address || null,
    principal,
    ratePercent: num(terms?.interestRate),
    termMonths: num(terms?.amortizationTermMonths),
    pointsPercent,
    pointsAmount,
    closingDate: c.loanStartDate || null,
  };
}

export default function CommitmentPreviewPage() {
  const params = useParams();
  const contractId = params?.id as string;
  const { t } = useSite();
  const copy = t.commitmentPreview.page;
  const [data, setData] = useState<LetterPreviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!contractId) return;
    let stale = false;
    apiFetch(API_ROUTES.contracts.byId(contractId))
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) throw apiErrorFromBody(json, res.status);
        if (!stale) setData(toLetterData(json.data as PreviewContract));
      })
      .catch((err) => {
        if (!stale) setError(apiErrorText(err));
      });
    return () => {
      stale = true;
    };
  }, [contractId, attempt]);

  const retry = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  return (
    <div className="mx-auto w-full max-w-[816px] min-w-0">
      <Link href={`/lenderDashboard/contracts/${contractId}`} className="text-[13px] font-semibold text-accent no-underline hover:underline">
        ← {copy.back}
      </Link>
      <h1 className="mt-2 text-[20px] font-extrabold tracking-[-0.3px] text-ink">{copy.title}</h1>
      <p className="mb-5 mt-1 text-[13px] text-ink-2">{copy.viewOnly}</p>

      {error ? (
        <div role="alert" className="rounded-[8px] border border-rule bg-surface p-5 text-[13px] text-ink">
          <p className="font-bold">{copy.errorTitle}</p>
          <p className="mt-1 text-ink-2">{error}</p>
          <button type="button" onClick={retry} className="mt-3 min-h-11 rounded-[6px] border border-rule-strong bg-surface px-4 text-[13px] font-semibold text-ink hover:bg-surface-2">
            {copy.retry}
          </button>
        </div>
      ) : !data ? (
        <p className="py-10 text-center text-[13px] text-ink-2">{copy.loading}</p>
      ) : (
        <CommitmentLetterPreview data={data} />
      )}
    </div>
  );
}
