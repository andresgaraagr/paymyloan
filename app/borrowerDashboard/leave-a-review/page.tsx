"use client";

import { api, apiFetch } from "@/app/lib/apiFetch";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import { FormMessage } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";

function LeaveReviewContent() {
  const { t } = useSite();
  const lr = t.leaveReview;
  const searchParams = useSearchParams();
  const router = useRouter();
  const contractId = searchParams?.get("contractId");

  const [contract, setContract] = useState<any>(null);
  const [pending, setPending] = useState<{ contractId: string; contractNumber?: string; counterpartName?: string; lenderCompanyId?: string; direction?: string }[]>([]);
  const [chosenId, setChosenId] = useState<string | null>(contractId);
  
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await api<typeof pending>(API_ROUTES.reviews.pending);
        if (!cancelled && Array.isArray(rows)) {
          const mine = rows.filter((r) => r.direction !== "LENDER_TO_BORROWER");
          setPending(mine.length ? mine : rows);
          if (!contractId && (mine[0] || rows[0])) setChosenId((mine[0] || rows[0]).contractId);
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { cancelled = true; };
  }, [contractId]);

  useEffect(() => {
    const id = chosenId || contractId;
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch(API_ROUTES.contracts.byId(id));
        const json = await res.json();
        if (!cancelled && json.success) setContract(json.data);
      } catch (e) {
        console.error("No se pudo cargar el contrato:", e);
      }
    })();
    return () => { cancelled = true; };
  }, [chosenId, contractId]);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= 500) {
      setReviewText(val);
    }
  };

  const rv = t.forms.review;
  const [reviewError, setReviewError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!rating) return setReviewError(rv.ratingRequired);
    if (!reviewText.trim()) return setReviewError(rv.textRequired);
    
    // Verificación de información de contacto (mismas regex del HTML)
    const phoneRegex = /\d{7,}/;
    const emailRegex = /\S+@\S+\.\S+/;
    if (phoneRegex.test(reviewText) || emailRegex.test(reviewText)) return setReviewError(rv.noContact);
    setReviewError(null);

    setIsSubmitting(true);
    try {
      // La API no tiene campo para "tags", asi que los anexamos al inicio del comentario
      const finalComment = selectedTags.length > 0 
        ? `[Tags: ${selectedTags.join(", ")}] ${reviewText.trim()}`
        : reviewText.trim();

      const id = chosenId || contractId;
      if (!id) return setReviewError(rv.errorSubmit);
      const res = await apiFetch(API_ROUTES.contracts.reviews(id), {
        method: "POST",
        body: JSON.stringify({
          rating,
          comment: finalComment
        })
      });

      await throwIfNotOk(res);
      setIsSubmitted(true);
    } catch (e) {
      console.error(e);
      setReviewError(apiErrorMessage(t.apiErrors, e, { generic: rv.errorSubmit }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const address = contract?.property?.addressLine1 || "—";
  const amount = contract?.currentTerms?.principalAmount != null ? `$${Number(contract.currentTerms.principalAmount).toLocaleString()}` : "—";
  const rate = contract?.currentTerms?.interestRate != null ? `${contract.currentTerms.interestRate}%` : "—";
  const term = contract?.currentTerms?.amortizationTermMonths != null ? `${contract.currentTerms.amortizationTermMonths} ${t.contractDetail.months}` : "—";
  const closedDate = contract?.paidOffAt ? new Date(contract.paidOffAt).toLocaleDateString() : "—";
  const lenderName = contract?.lenderCompany?.companyName || "—";
  const lenderInitials = lenderName === "—" ? "—" : lenderName.substring(0, 2).toUpperCase();
  const lenderRole = contract?.lenderCompany ? [contract.lenderCompany.city, contract.lenderCompany.state].filter(Boolean).join(", ") || "—" : "—";

  return (
    <div className="max-w-[600px] mx-auto animate-in fade-in duration-300 font-sans pb-10">
      
      <div className="text-[24px] font-[800] text-ink mb-[6px]">
        {lr.pageTitle}
      </div>
      <div className="text-[14px] text-ink-3 mb-[32px] leading-[1.6]">
        {lr.pageSub}
      </div>
      {pending.length > 1 && (
        <label className="mb-[16px] block text-[13px] text-ink-2">
          <select value={chosenId || ""} onChange={(e) => setChosenId(e.target.value)} className="mt-1 w-full rounded-md border border-rule px-3 py-2 text-ink">
            {pending.map((row) => (
              <option key={row.contractId} value={row.contractId}>{row.contractNumber || row.counterpartName || row.contractId}</option>
            ))}
          </select>
        </label>
      )}

      <div className="bg-surface border border-rule rounded-[10px] p-[16px_20px] mb-[28px] flex items-center justify-between shadow-sm">
        <div>
          <div className="text-[14px] font-[700] text-ink">{address}</div>
          <div className="text-[12px] text-ink-3 mt-[2px]">{amount} · {rate} · {term} · Closed {closedDate}</div>
        </div>
        <span className="bg-success-soft text-success text-[11px] font-[700] p-[3px_10px] rounded-[10px] shrink-0">
          {lr.closedBadge}
        </span>
      </div>

      {!isSubmitted ? (
        <div className="bg-surface border border-rule rounded-[12px] p-[28px_32px] mb-[20px] shadow-sm animate-in fade-in zoom-in-95">
          <div className="text-[15px] font-[800] text-ink mb-[6px]">{lr.rateTitle}</div>
          <div className="text-[13px] text-ink-3 mb-[20px]">{lr.rateSub}</div>

          <div className="flex items-center gap-[12px] mb-[20px]">
            <div className="w-[44px] h-[44px] rounded-full bg-brand-dark text-white text-[15px] font-[700] flex items-center justify-center shrink-0">
              {lenderInitials}
            </div>
            <div>
              <div className="text-[14px] font-[700] text-ink">{lenderName}</div>
              <div className="text-[12px] text-ink-3">{lenderRole}</div>
            </div>
          </div>

          <div className="flex gap-[8px] mb-[20px]">
            {[1, 2, 3, 4, 5].map((star) => (
              <div 
                key={star}
                onClick={() => setRating(star)}
                className={`text-[32px] cursor-pointer user-select-none transition-colors duration-100 ${star <= rating ? "text-[#f59e0b]" : "text-[#e6ebf1] hover:text-[#f59e0b]"}`}
              >
                ★
              </div>
            ))}
          </div>
          <div className="text-[12px] text-ink-3 -mt-[14px] mb-[20px]">
            {rating === 0 ? lr.tapToRate : lr.labels[rating]}
          </div>

          <div className="mt-[20px]">
            <label className="text-[13px] font-[700] text-ink block mb-[8px]">{lr.writeReview}</label>
            <textarea 
              value={reviewText}
              onChange={handleTextChange}
              placeholder={lr.reviewPh}
              className="w-full border-[1.5px] border-rule rounded-[8px] p-[12px_14px] text-[14px] font-sans outline-none resize-y min-h-[100px] transition-colors focus:border-accent text-ink"
            ></textarea>
            <div className="text-[11px] text-ink-3 text-right mt-[4px]">
              {reviewText.length} / 500
            </div>
          </div>

          <div className="mt-[16px]">
            <div className="text-[12px] font-[700] text-ink-3 uppercase tracking-[0.4px] mb-[8px]">{lr.tagsTitle}</div>
            <div className="flex flex-wrap gap-[8px]">
              {lr.tags.map((tag: string, idx: number) => (
                <div 
                  key={idx}
                  onClick={() => handleTagToggle(tag)}
                  className={`border-[1.5px] rounded-[20px] p-[5px_14px] text-[12px] font-[600] cursor-pointer transition-all duration-100 select-none ${selectedTags.includes(tag) ? "bg-accent-soft border-accent text-accent" : "border-rule text-ink-2 hover:border-accent hover:text-accent"}`}
                >
                  {tag}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#f8f9ff] border border-rule rounded-[8px] p-[12px_16px] text-[12px] text-ink-3 leading-[1.6] mt-[16px]">
            <strong className="text-ink">{lr.importantNote.split(":")[0]}:</strong>{lr.importantNote.split(":")[1]}
          </div>

          <FormMessage type="error" className="mt-[16px]">{reviewError}</FormMessage>
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-accent text-white border-none rounded-[6px] p-[14px] text-[15px] font-[700] cursor-pointer mt-[24px] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? "..." : lr.submitBtn}
          </button>
          <button 
            onClick={() => router.push("/borrowerDashboard")}
            disabled={isSubmitting}
            className="w-full bg-surface border-[1.5px] border-rule text-ink-2 rounded-[6px] p-[13px] text-[14px] font-[600] cursor-pointer mt-[10px] transition-colors hover:border-ink-3 disabled:opacity-50"
          >
            {lr.skipBtn}
          </button>
        </div>
      ) : (
        <div className="text-center p-[20px_0] animate-in fade-in zoom-in-95">
          <div className="text-[48px] mb-[16px]">🌟</div>
          <div className="text-[20px] font-[800] text-ink mb-[8px]">{lr.submittedTitle}</div>
          <div className="text-[14px] text-ink-3 leading-[1.6] max-w-[400px] mx-auto">
            {lr.submittedSub.replace("{name}", lenderName)}
          </div>
          <button 
            onClick={() => router.push("/borrowerDashboard")}
            className="w-full max-w-[280px] bg-accent text-white border-none rounded-[6px] p-[14px] text-[15px] font-[700] cursor-pointer mt-[24px] mx-auto block transition-opacity hover:opacity-90"
          >
            {lr.backBtn}
          </button>
        </div>
      )}

    </div>
  );
}

export default function LeaveReviewPage() {
  return (
    <SiteShell isDashboard={true}>
      <Suspense fallback={<div className="p-8 text-ink-3">Cargando vista...</div>}>
        <LeaveReviewContent />
      </Suspense>
    </SiteShell>
  );
}