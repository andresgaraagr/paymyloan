"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { ChevronLeft } from "lucide-react";

import QuoteHistory, { type QuoteRound } from "@/app/components/ambos/QuoteHistory";
import PropertyGallery from "@/app/components/ambos/PropertyGallery";
import SubmitOfferModal from "@/app/lenderDashboard/lenderViewsComponents/browseDeals/SubmitOfferModal";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";
import { formatDealNumber } from "@/app/lib/dealNumber";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function LenderDealDetailPage() {
  return <LenderDealDetailContent />;
}

function LenderDealDetailContent() {
  const params = useParams();
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const m = t.marketplace.dealDetails;

  // Estados de datos
  const [deal, setDeal] = useState<any>(null);
  const [borrowerRating, setBorrowerRating] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para el modal de oferta
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  // Términos con los que se abre el modal al responder una oferta propia.
  const [reply, setReply] = useState<any>(undefined);
  const [reloadKey, setReloadKey] = useState(0);
  const [deckNote, setDeckNote] = useState<string | null>(null);

  // Fetch del trato y la calificacion
  useEffect(() => {
    async function fetchDealData() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Cargar el trato
        const dealRes = await fetch(`${BASE_URL}/api/marketplace/loan-requests/${params.id}`, { headers });
        const dealJson = await dealRes.json();

        if (dealJson.success && dealJson.data) {
          const dealData = dealJson.data;
          setDeal(dealData);
          // El estado loanRaw ahora se maneja internamente en el SubmitOfferModal

          // 2. Si el trato tiene borrowerProfileId, cargamos su calificacion
          if (dealData.borrowerProfileId) {
            const ratingRes = await fetch(`${BASE_URL}/api/borrowers/${dealData.borrowerProfileId}/rating`, { headers });
            const ratingJson = await ratingRes.json();
            if (ratingJson.success) {
              setBorrowerRating(ratingJson.data);
            }
          }
        } else {
          setError(apiErrorText(apiErrorFromBody(dealJson, 0, t.marketplace.errorFetch)));
        }
      } catch (e) {
        setError(t.marketplace.errorNetwork);
      } finally {
        setIsLoading(false);
      }
    }
    fetchDealData();
  }, [params.id, reloadKey, t.marketplace.errorFetch, t.marketplace.errorNetwork]);

  const formatCurrency = (val: number | string) => {
    const num = Number(val) || 0;
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(num);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="text-sm text-ink-3">{t.marketplace.loading}</div>
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="text-sm text-red-500">{error || "Trato no encontrado"}</div>
      </div>
    );
  }

  // Variables derivadas del trato real
  const arv = Number(deal.property?.afterRepairValue || 0);
  const rehab = Number(deal.rehabAmount || 0);
  const purchase = Number(deal.purchasePrice || 0);
  const requested = Number(deal.totalLoanAmountRequested || 0);
  const ltv = arv > 0 ? Math.round((requested / arv) * 100) : 0;
  const allIn = purchase + rehab;
  const profit = arv - allIn;
  const deck = t.uiV14.deck;
  const anon = t.uiV14.anon;
  const displayAddress = anon.addressHidden;
  const displayCityState = [deal.property?.city, deal.property?.state].filter(Boolean).join(", ");

  // El back solo devuelve las cotizaciones de las empresas de este Lender.
  const myQuote = deal.quotes?.[0];
  const rounds: QuoteRound[] = myQuote?.rounds || [];
  const lastRound = rounds[rounds.length - 1];
  const borrowerReplied = lastRound?.authorRole === "BORROWER";
  const statusLabel = myQuote
    ? t.dashboardLender.offersSent.status[myQuote.status as keyof typeof t.dashboardLender.offersSent.status] || myQuote.status
    : "";

  const openOffer = (terms?: Omit<QuoteRound, "id" | "authorRole" | "message" | "createdAt">) => {
    setReply(terms && { structure: myQuote.structure, ...terms, lenderCompanyId: myQuote.lenderCompanyId });
    setIsOfferModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-bg p-4 sm:p-6 lg:p-10 font-sans">
      <div className="mx-auto max-w-[1100px]">
        <Link
          href="/lenderDashboard/browse-deals"
          className="mb-6 inline-flex items-center gap-2 rounded-md border border-rule bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink-2 transition-colors hover:border-ink-3"
        >
          <ChevronLeft size={16} />
          {m.back}
        </Link>

        <div className="flex flex-col items-start gap-6 lg:flex-row">
          {/* LEFT COLUMN */}
          <div className="flex-1 w-full space-y-6">
            
            {/* Header & Gallery */}
            <div className="rounded-[10px] border border-rule bg-surface p-5">
              <div className="mb-4 flex flex-col justify-between sm:flex-row sm:items-start">
                <div>
                  <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    <span className="h-2 w-2 rounded-full bg-green-600"></span>
                    {deal.status === "PUBLISHED" ? (isEs ? "Necesita Fondeo" : "Needs Funding") : deal.status}
                  </div>
                  <h1 className="mb-1 text-[22px] font-black tracking-tight text-ink">{displayAddress}</h1>
                  <p className="text-sm text-ink-3">{anon.dealNo} {formatDealNumber(deal.id)}</p>
                  <p className="text-sm text-ink-3">{displayCityState}</p>
                  <p className="mt-1 text-[12px] text-ink-3">{anon.untilSigned}</p>
                </div>
                <div className="mt-2 text-left sm:mt-0 sm:text-right">
                  <div className="mb-1 text-[11px] text-ink-3">
                    {new Date(deal.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-[11px] text-ink-3 uppercase">{deal.projectType?.replace(/_/g, " ")}</div>
                </div>
              </div>

              {/* key: al abrirse la dirección el mapa vuelve a la primera vista */}
              <PropertyGallery key={deal.id} loanRequestId={deal.id} property={{ ...(deal.property || {}), addressLine1: undefined, postalCode: undefined }} isEs={isEs} />
            </div>

            {/* Borrower Profile */}
            <div className="rounded-[10px] border border-rule bg-surface overflow-hidden">
              <div className="flex items-center justify-between border-b border-rule px-[18px] py-3.5">
                <div className="text-[13px] font-extrabold text-ink">{m.borrowerProfile}</div>
                <div className="text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.identityShielded}</div>
              </div>

              <div className="flex items-center gap-3.5 border-b border-rule bg-surface-2 px-[18px] py-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[16px] font-black text-accent" aria-hidden>
                  B
                </div>
                <div>
                  <div className="mb-0.5 text-sm font-extrabold text-ink">{anon.borrower}</div>
                  <div className="text-[11px] text-ink-3">{anon.untilSigned}</div>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-rule px-[18px] py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-[52px] w-[52px] flex-col items-center justify-center rounded-full border-2 border-accent bg-accent-soft">
                    <span className="text-lg font-black leading-none text-accent">
                      {borrowerRating?.average ? borrowerRating.average.toFixed(1) : "N/D"}
                    </span>
                    <span className="text-[8px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.score}</span>
                  </div>
                  <div className="text-[11px] leading-[1.6] text-ink-2">
                    <strong className="text-ink">{m.goodStanding}</strong><br />
                    {borrowerRating?.count || 0} {isEs ? "Reseñas recibidas" : "Reviews received"}
                  </div>
                </div>
              </div>

              <div className="px-[18px] py-3 text-[11px] leading-[1.5] text-ink-3">
                {m.shieldNote}
              </div>
            </div>

            {/* Deal Numbers */}
            <div className="rounded-[10px] border border-rule bg-surface p-5">
              <div className="mb-3.5 border-b-2 border-accent-soft pb-2 text-[12px] font-bold uppercase tracking-[0.7px] text-accent">
                {m.dealNumbers}
              </div>
              <div className="grid grid-cols-2 gap-[1px] overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-4">
                <div className="bg-surface p-3.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.loanRequested}</div>
                  <div className="text-[18px] font-extrabold text-ink">{formatCurrency(requested)}</div>
                </div>
                <div className="bg-surface p-3.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.arv}</div>
                  <div className="text-[18px] font-extrabold text-ink">{formatCurrency(arv)}</div>
                </div>
                <div className="bg-surface p-3.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.ltvLabel}</div>
                  <div className={`text-[18px] font-extrabold ${ltv > 75 ? "text-red-500" : "text-accent"}`}>{ltv}%</div>
                </div>
                <div className="bg-surface p-3.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{isEs ? "Tipo" : "Type"}</div>
                  <div className="text-[14px] font-extrabold text-ink capitalize">{deal.projectType?.replace(/_/g, " ").toLowerCase()}</div>
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div><span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.purchasePrice}</span><span className="text-[13px] font-semibold text-ink">{formatCurrency(purchase)}</span></div>
                <div><span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.rehabBudget}</span><span className="text-[13px] font-semibold text-ink">{formatCurrency(rehab)}</span></div>
                <div><span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.allInCost}</span><span className="text-[13px] font-semibold text-ink">{formatCurrency(allIn)}</span></div>
                <div><span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{m.profitArv}</span><span className="text-[13px] font-semibold text-ink">{formatCurrency(profit)}</span></div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (OFFER FORM) */}
          <div className="w-full lg:sticky lg:top-[90px] lg:w-[380px] shrink-0 rounded-xl border border-rule bg-surface p-6 shadow-sm">
            <h2 className="mb-1 text-[18px] font-extrabold text-ink">{myQuote ? (isEs ? "Negociación" : "Negotiation") : deck.makeOffer}</h2>
            <p className="mb-5 text-xs text-ink-3">{displayAddress}{displayCityState ? ` · ${displayCityState}` : ""}</p>

            <div className="mb-4 rounded-lg border border-rule bg-surface-2 p-4 text-sm text-ink-2">
              <div className="mb-2 flex justify-between">
                <span>{m.formLoanAmount}</span>
                <span className="font-semibold text-ink">{formatCurrency(requested)}</span>
              </div>
              <div className="mb-2 flex justify-between">
                <span>{m.arv}</span>
                <span className="font-semibold text-ink">{formatCurrency(arv)}</span>
              </div>
              <div className="flex justify-between border-t border-rule pt-3 font-extrabold text-ink">
                <span>{m.ltvLabel}</span>
                <span className={ltv > 75 ? "text-red-500" : "text-accent"}>{ltv}%</span>
              </div>
            </div>

            {!myQuote ? (
              <Link href={`/lenderDashboard/browse-deals/${deal.id}/offer`} className="mb-2 block w-full cursor-pointer rounded-md bg-accent py-3 text-center text-[14px] font-bold text-white no-underline shadow-sm hover:opacity-90">
                {deck.makeOffer}
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[12px] font-bold text-ink">
                  <span>{isEs ? "Tu oferta" : "Your offer"} · {myQuote.lenderCompany?.companyName}</span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] uppercase text-accent">{statusLabel}</span>
                </div>
                {borrowerReplied && myQuote.status === "SUBMITTED" && (
                  <p className="m-0 text-[12px] font-semibold text-accent">
                    {isEs ? "El prestatario quiere negociar. Estas son las condiciones que aceptaría." : "The borrower wants to negotiate. These are the terms they would accept."}
                  </p>
                )}
                <QuoteHistory rounds={rounds} viewer="LENDER" isEs={isEs} />
                {myQuote.status !== "SUBMITTED" ? (
                  <p className="m-0 text-[12px] text-ink-3">
                    {isEs ? "Esta oferta se cerró; no puedes enviar otra en esta solicitud." : "This offer is closed; you can't send another one on this request."}
                  </p>
                ) : (
                  <>
                    <button onClick={() => openOffer(borrowerReplied ? lastRound : myQuote)} className="w-full cursor-pointer rounded-md bg-accent py-3 text-[14px] font-bold text-white transition-colors hover:bg-blue-700">
                      {isEs ? "Enviar contraoferta" : "Send counteroffer"}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="mt-3 rounded-lg border border-dashed border-rule p-3 text-[12px] text-ink-2">
              <div className="font-bold text-ink">{deck.funding}</div>
              <div className="mt-1 flex justify-between"><span>{deck.purchaseAtClose}</span><span>{purchase ? formatCurrency(purchase) : deck.notSupplied}</span></div>
              <div className="flex justify-between"><span>{deck.rehabHoldback}</span><span>{rehab ? formatCurrency(rehab) : deck.notSupplied}</span></div>
            </div>
            <div className="mt-3 rounded-lg bg-surface-2 p-3 text-[12px] text-ink-2">
              <div className="font-bold text-ink">{deck.notesTitle}</div>
              <p className="mt-1">{deck.notesEmpty}</p>
            </div>
            <p className="mt-3 text-[12px] text-ink-3">{deck.verifiedLoans}. {deck.verifiedLoansNote}</p>
            {deckNote && <p className="mt-2 text-[12px] font-semibold text-amber" role="status">{deckNote}</p>}
            <div className="mt-3 flex flex-col gap-2">
              <button type="button" onClick={() => setDeckNote(deck.passNote)} className="rounded-md border border-rule py-2 text-[13px] font-bold text-ink">{deck.pass}</button>
              <button type="button" onClick={() => setDeckNote(deck.askNote)} className="rounded-md border border-rule py-2 text-[13px] font-bold text-ink">{deck.ask}</button>
              <button type="button" onClick={() => setDeckNote(deck.reportNote)} className="rounded-md border border-rule py-2 text-[13px] font-bold text-ink">{deck.report}</button>
            </div>
            <hr className="my-4 border-rule" />
            <p className="text-center text-[11px] leading-[1.6] text-ink-3">
              {m.offerNote}
            </p>
          </div>
        </div>
      </div>
    <SubmitOfferModal 
        isOpen={isOfferModalOpen} 
        onClose={() => setIsOfferModalOpen(false)} 
        dealId={params.id as string} 
        requestedAmount={requested} 
        initial={reply}
        onSent={() => setReloadKey((k) => k + 1)}
      />
    </div>
  );
}