"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { api, apiFetch, toList } from "@/app/lib/apiFetch";
import { openDoc } from "@/app/lib/documents";
import { API_ROUTES } from "@/app/lib/endpoints";
import QuoteHistory from "@/app/components/ambos/QuoteHistory";
import PropertyGallery from "@/app/components/ambos/PropertyGallery";
import NegotiateForm from "./NegotiateForm";
import { apiErrorMessage, apiErrorDetail, apiErrorFromBody } from "@/app/lib/apiErrors";
import { notify } from "@/app/components/ambos/Toast";
import { useConfirm } from "@/app/components/ambos/ConfirmDialog";
import { apiErrorText } from "@/app/lib/liveCopy";

function OffersPanel({
  isEs, quotes, deal, id, negotiatingId, setNegotiatingId, setReloadKey, isSelecting, onSelect, formatCurrency, verify,
}: {
  isEs: boolean;
  quotes: any[];
  deal: { status: string };
  id: string;
  negotiatingId: string | null;
  setNegotiatingId: (id: string | null) => void;
  setReloadKey: (fn: (k: number) => number) => void;
  isSelecting: boolean;
  onSelect: (quoteId: string, offerRoundId?: string) => void;
  formatCurrency: (val: any) => string;
  verify: { verifiedBadge: string; pendingBadge: string; statusUnknown: string };
}) {
  return (
    <div className="rounded-[12px] border border-accent bg-accent-soft p-[20px] shadow-sm">
      <h2 className="mb-[4px] text-[15px] font-[800] text-accent">{isEs ? "Ofertas recibidas" : "Offers received"}</h2>
      <p className="mb-[16px] text-[12px] text-accent/80">
        {quotes.length} {isEs ? "oferta(s) en este trato." : "offer(s) on this deal."}
      </p>
      <div className="space-y-4">
        {quotes.length === 0 ? (
          <div className="text-center p-4 bg-white/50 rounded-lg border border-accent/20 text-[12px] text-accent">
            {isEs ? "Esperando ofertas de prestamistas..." : "Waiting for lender offers..."}
          </div>
        ) : (
          quotes.map((quote) => (
            <div key={quote.id} className="bg-surface rounded-[10px] p-[16px] border border-accent/20 shadow-sm relative overflow-hidden">
              {quote.status === "SELECTED" && <div className="absolute top-0 left-0 w-full h-1 bg-success"></div>}
              <div className="mb-3">
                <div className="text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">{isEs ? "Prestamista" : "Lender"}</div>
                <div className="text-[13px] font-[800] text-ink">{quote.lenderCompany?.companyName || (isEs ? "Inversor Privado" : "Private Investor")}</div>
                {(() => {
                  const status = String(quote.lenderCompany?.verificationStatus ?? quote.verificationStatus ?? "");
                  if (status === "APPROVED") return <span className="mt-1 inline-block rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success">✓ {verify.verifiedBadge}</span>;
                  if (status === "PENDING" || status === "IN_REVIEW" || status === "SUBMITTED") return <span className="mt-1 inline-block rounded-full bg-amber-soft px-2 py-0.5 text-[11px] font-bold text-amber">{verify.pendingBadge}</span>;
                  return <span className="mt-1 block text-[11px] text-ink-3">{verify.statusUnknown}</span>;
                })()}
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <div className="text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">Monto</div>
                  <div className="text-[14px] font-[700] text-ink">{formatCurrency(quote.principalAmount)}</div>
                </div>
                <div>
                  <div className="text-[10px] font-[700] uppercase tracking-[0.5px] text-ink-3">Tasa / Plazo</div>
                  <div className="text-[14px] font-[700] text-ink">{quote.interestRate}% / {quote.amortizationTermMonths}m</div>
                </div>
              </div>
              {quote.rounds?.length > 0 && (
                <div className="mb-3">
                  <QuoteHistory rounds={quote.rounds} viewer="BORROWER" isEs={isEs} />
                </div>
              )}
              {deal.status === "PUBLISHED" && quote.status === "SUBMITTED" && (
                negotiatingId === quote.id ? (
                  <NegotiateForm dealId={id} quote={quote} isEs={isEs} onCancel={() => setNegotiatingId(null)} onSent={() => { setNegotiatingId(null); setReloadKey((k) => k + 1); }} />
                ) : (
                  <button onClick={() => setNegotiatingId(quote.id)} className="mb-2 w-full py-[8px] border border-accent bg-surface text-accent text-[12px] font-[700] rounded-[6px] hover:bg-accent-soft transition-colors">
                    {isEs ? "Negociar" : "Negotiate"}
                  </button>
                )
              )}
              {deal.status !== "MATCHED" && quote.status === "SUBMITTED" ? (
                quote.rounds?.at(-1)?.authorRole === "BORROWER" ? (
                  <div className="rounded-[6px] bg-amber-soft px-2 py-[8px] text-center text-[12px] font-[600] text-amber">
                    {isEs ? "Esperando la respuesta del prestamista a tu contraoferta." : "Waiting for the lender to answer your counteroffer."}
                  </div>
                ) : (
                  <button onClick={() => onSelect(quote.id, quote.rounds?.findLast((r: { authorRole: string }) => r.authorRole === "LENDER")?.id)} disabled={isSelecting} className="w-full py-[8px] bg-accent text-white text-[12px] font-[700] rounded-[6px] hover:bg-blue-700 transition-colors disabled:opacity-50">
                    {isSelecting ? "..." : (isEs ? "Aceptar Oferta" : "Accept Offer")}
                  </button>
                )
              ) : (
                <div className={`text-center py-[6px] rounded-[6px] text-[11px] font-[700] ${quote.status === "SELECTED" ? "bg-success-soft text-success" : "bg-surface-2 text-ink-3"}`}>
                  {quote.status}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function DealView() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { lang, t } = useSite();
  const dp = t.dealPage;
  const isEs = lang === "es";
  
  const [deal, setDeal] = useState<any>(null);
  const [entity, setEntity] = useState<{ entityName?: string; entityType?: string; status?: string } | null>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [negotiatingId, setNegotiatingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // Contrato del trato y sus documentos por casilla (COMMITMENT_LETTER, PROPERTY_INSURANCE)
  const [contractId, setContractId] = useState<string | null>(null);
  const [docs, setDocs] = useState<Record<string, { id: string; originalFileName: string }>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Estado para el modal de elementos bloqueados
  const [infoModal, setInfoModal] = useState<{ title: string; desc: string } | null>(null);

  // Manejador que abre documentos reales (despues) o muestra el modal educativo
  const handleItemClick = (title: string, desc: string, isAvailable: boolean) => {
    if (isAvailable) {
      console.log(`Abriendo ${title}...`);
    } else {
      setInfoModal({ title, desc });
    }
  };

  useEffect(() => {
    // Evita hacer fetch si Next.js aún no extrae el ID de la URL
    if (!id) return;

    async function fetchDealData() {
      try {
        console.log(`Solicitando detalles del Deal ID: ${id}...`);
        
        // Construimos la URL basados en tus endpoints existentes
        const dealUrl = `${API_ROUTES.borrowers.meLoanRequests}/${id}`;
        const quotesUrl = `${API_ROUTES.borrowers.meLoanRequests}/${id}/quotes`;

        const [dealRes, quotesRes, verRes] = await Promise.all([
          apiFetch(dealUrl),
          apiFetch(quotesUrl),
          apiFetch(API_ROUTES.borrowers.meVerification).catch(() => null),
        ]);
        if (verRes && verRes.ok) {
          const vJson = await verRes.json().catch(() => null);
          if (vJson?.data) setEntity(vJson.data);
        }

        if (dealRes.ok) {
          const dJson = await dealRes.json();
          if (dJson.success) {
            setDeal(dJson.data);
          } else {
            console.error("Error lógico en la API de Deal:", dJson);
            setErrorMsg(apiErrorText(apiErrorFromBody(dJson)));
          }
        } else {
          console.error(`Error HTTP ${dealRes.status} al pedir el trato:`, await dealRes.text());
          setErrorMsg(`Error HTTP ${dealRes.status}`);
        }
        
        if (quotesRes.ok) {
          const qJson = await quotesRes.json();
          if (qJson.success) {
            setQuotes(qJson.data.items || qJson.data || []);
          }
        } else {
           console.warn(`Error HTTP ${quotesRes.status} al pedir quotes. Puede ser normal si no hay.`);
        }

      } catch (error) {
        console.error("Excepción en fetchDealData:", error);
        setErrorMsg("Fallo de red al conectar con el servidor.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchDealData();
  }, [id, reloadKey]);

  useEffect(() => {
    if (!id || deal?.status !== "MATCHED") return;
    api(API_ROUTES.contracts.base + "?pageSize=100")
      .then((d) => {
        const c = toList<{ id: string; loanRequestId: string | null }>(d).find((x) => x.loanRequestId === id);
        if (!c) return;
        setContractId(c.id);
        return api(API_ROUTES.documents.byContract(c.id)).then((r) =>
          setDocs(Object.fromEntries(toList<{ id: string; originalFileName: string; category: string | null }>(r).filter((x) => x.category).map((x) => [x.category, x]))),
        );
      })
      .catch(() => {});
  }, [id, deal?.status]);
  const [confirm, confirmDialog] = useConfirm();

  const handleSelectQuote = async (quoteId: string, offerRoundId?: string) => {
    if (!(await confirm({ title: t.forms.acceptOffer.title, message: t.forms.acceptOffer.confirm, confirmLabel: t.forms.acceptOffer.confirmLabel }))) return;
    
    setIsSelecting(true);
    try {
      const selectUrl = `${API_ROUTES.borrowers.meLoanRequests}/${id}/quotes/${quoteId}/select`;
      const res = await apiFetch(selectUrl, { method: "POST", body: JSON.stringify({ offerRoundId }) });
      
      if (res.ok) {
        notify("success", t.forms.acceptOffer.accepted);
        const contractId = (await res.json()).data?.contractId;
        if (contractId) router.push(`/borrowerDashboard/contracts/${contractId}`);
        else setReloadKey((k) => k + 1);
      } else {
        const err = await res.json();
        notify("error", apiErrorMessage(t.apiErrors, apiErrorFromBody(err, res.status, t.forms.acceptOffer.error)));
        setReloadKey((k) => k + 1); // la oferta pudo cambiar: mostrar la vigente
      }
    } catch (error) {
      console.error("Error seleccionando la oferta:", error);
      notify("error", apiErrorMessage(t.apiErrors, error));
    } finally {
      setIsSelecting(false);
    }
  };

  const handlePublish = async () => {
    if (isPublishing || deal?.status !== "DRAFT") return;
    setIsPublishing(true);
    setPublishError(null);
    try {
      const res = await apiFetch(API_ROUTES.borrowers.publishLoanRequest(id), { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPublishError(apiErrorDetail(t.apiErrors, apiErrorFromBody(json, res.status)));
        return;
      }
      setDeal((prev: { status?: string } | null) => (prev ? { ...prev, status: "PUBLISHED" } : prev));
      notify("success", t.loanRequestActions.published);
      setReloadKey((k) => k + 1);
    } catch (error) {
      setPublishError(apiErrorDetail(t.apiErrors, error));
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: isEs ? "Eliminar trato" : "Delete deal",
      message: isEs ? "Se eliminará esta solicitud y se declinarán las ofertas recibidas. No se puede deshacer." : "This request will be deleted and any offers received will be declined. This cannot be undone.",
      confirmLabel: isEs ? "Eliminar" : "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`${API_ROUTES.borrowers.meLoanRequests}/${id}`, { method: "DELETE" });
      notify("success", isEs ? "Trato eliminado" : "Deal deleted");
      router.push("/borrowerDashboard/deals");
    } catch (error) {
      notify("error", apiErrorMessage(t.apiErrors, error));
      setReloadKey((k) => k + 1); // pudo cambiar de estado
    }
  };

  const formatCurrency = (val: any) => {
    const num = parseFloat(val);
    if (isNaN(num)) return "$0";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
  };

  if (isLoading) {
    return <div className="p-10 text-[14px] text-ink-3 text-center">{isEs ? "Cargando detalles del trato..." : "Loading deal details..."}</div>;
  }

  // Muestra visualmente el error específico en la UI
  if (errorMsg || !deal) {
    return (
      <div className="p-10 text-center max-w-[500px] mx-auto">
        <div className="text-[18px] font-bold text-crit mb-2">{isEs ? "No se encontró el trato." : "Deal not found."}</div>
        <div className="text-[14px] text-ink-3">
          {errorMsg || "La petición devolvió nulo. Revisa la consola del navegador (F12) para ver los detalles exactos del rechazo del backend."}
        </div>
        <Link href="/borrowerDashboard/deals" className="mt-6 inline-block rounded-md bg-surface-2 border border-rule px-4 py-2 text-[13px] font-semibold text-ink-2 hover:bg-rule transition-colors">
          {isEs ? "Volver a mis tratos" : "Back to my deals"}
        </Link>
      </div>
    );
  }

  // Entidad que presto: la cotizacion seleccionada del trato
  const lenderCo = quotes.find((q) => q.status === 'SELECTED')?.lenderCompany;

  const renderProgressBar = (status: string, quotesCount: number = 0) => {
    let step = 1;
    const isAborted = status === "WITHDRAWN" || status === "CANCELLED";

    if (status === "DRAFT") step = 1;
    if (status === "PUBLISHED") step = quotesCount > 0 ? 3 : 2;
    if (status === "WITHDRAWN") step = quotesCount > 0 ? 3 : 2;
    if (status === "MATCHED") step = 4;

    const Circle = ({ sNum, label }: { sNum: number; label: string }) => {
      const isPast = step > sNum && !isAborted;
      const isActive = step === sNum && !isAborted;
      const isError = isAborted && step === sNum;

      if (isError) {
        return (
          <div className="flex flex-col items-center relative z-10 shrink-0">
            <div className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border-[2px] border-crit bg-crit text-[8px] font-[700] text-white">X</div>
            <div className="absolute top-[20px] whitespace-nowrap text-[8px] font-[700] text-crit">{isEs ? "Retirado" : "Withdrawn"}</div>
          </div>
        );
      }
      
      if (isPast) {
        return (
          <div className="flex flex-col items-center relative z-10 shrink-0">
            <div className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border-[2px] border-success bg-success text-[8px] font-[700] text-white">✓</div>
            <div className="absolute top-[20px] whitespace-nowrap text-[8px] text-success">{label}</div>
          </div>
        );
      }
      if (isActive) {
        return (
          <div className="flex flex-col items-center relative z-10 shrink-0">
            <div className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border-[2px] border-accent bg-accent text-[8px] font-[700] text-white shadow-[0_0_0_2px_rgba(99,91,255,0.15)]">{sNum}</div>
            <div className="absolute top-[20px] whitespace-nowrap text-[8px] font-[700] text-accent">{label}</div>
          </div>
        );
      }
      return (
        <div className="flex flex-col items-center relative z-10 shrink-0">
          <div className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border-[2px] border-rule bg-surface text-[8px] font-[700] text-ink-3">{sNum}</div>
          <div className="absolute top-[20px] whitespace-nowrap text-[8px] text-ink-3">{label}</div>
        </div>
      );
    };

    const Line = ({ sNum }: { sNum: number }) => (
      <div className={`h-[2px] flex-1 mx-[2px] ${step > sNum && !isAborted ? "bg-success" : "bg-rule"}`}></div>
    );

    return (
      <div className="flex w-full items-center justify-between pb-[18px] pt-[4px] px-[4px]">
        <Circle sNum={1} label={isEs ? "Borrador" : "Draft"} />
        <Line sNum={1} />
        <Circle sNum={2} label={isEs ? "Listado" : "Listed"} />
        <Line sNum={2} />
        <Circle sNum={3} label={isEs ? "Ofertas" : "Offers"} />
        <Line sNum={3} />
        <Circle sNum={4} label={isEs ? "Aceptado" : "Accepted"} />
        <Line sNum={4} />
        <Circle sNum={5} label={isEs ? "Fondeado" : "Funded"} />
        <Line sNum={5} />
        <Circle sNum={6} label={isEs ? "Cerrado" : "Closed"} />
      </div>
    );
  };

  const hasDocuments = deal.status === "MATCHED" || Boolean(contractId) || Object.keys(docs).length > 0;
  const hasComms = deal.status === "MATCHED" && Boolean(lenderCo?.id);
  const hasContacts = deal.status === "MATCHED";
  const hasSide = hasDocuments || hasComms || hasContacts;
  const offers = (
    <OffersPanel
      isEs={isEs}
      quotes={quotes}
      deal={deal}
      id={id}
      negotiatingId={negotiatingId}
      setNegotiatingId={setNegotiatingId}
      setReloadKey={setReloadKey}
      isSelecting={isSelecting}
      onSelect={handleSelectQuote}
      formatCurrency={formatCurrency}
      verify={t.uiV14.verify}
    />
  );
  const prop = deal.property || {};
  const ltv = prop.afterRepairValue ? Math.round((deal.totalLoanAmountRequested / prop.afterRepairValue) * 100) : 0;

  return (
    <div className="animate-in fade-in duration-300 w-full pb-12">
      <Link href="/borrowerDashboard/deals" className="mb-[20px] inline-flex items-center gap-[8px] text-[12px] font-[700] uppercase tracking-wide text-ink-3 transition-colors hover:text-accent no-underline">
        <span>&larr;</span> {isEs ? "Volver a mis tratos" : "Back to my deals"}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Izquierda: Header + Detalles del Trato */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header del Trato */}
          <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-2">
            <div className="flex flex-1 gap-6 items-start w-full">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <div className="text-[28px] font-[900] text-ink leading-tight">{prop.addressLine1 || "Propiedad"}</div>
                  <div className="flex gap-2 mt-1 md:mt-0">
                    <span className="rounded-[10px] bg-surface-2 border border-rule px-[12px] py-[4px] text-[11px] font-[700] text-ink-2">
                      {deal.visibility}
                    </span>
                    {deal.status === "DRAFT" && (
                      <button type="button" onClick={handlePublish} disabled={isPublishing} className="rounded-[10px] bg-accent px-[12px] py-[4px] text-[11px] font-[700] text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
                        {isPublishing ? t.loanRequestActions.publishing : t.loanRequestActions.publish}
                      </button>
                    )}
                    {(deal.status === "DRAFT" || deal.status === "PUBLISHED") && (
                      <button type="button" onClick={handleDelete} className="rounded-[10px] border border-crit px-[12px] py-[4px] text-[11px] font-[700] text-crit transition-colors hover:bg-crit hover:text-white cursor-pointer">
                        {isEs ? "Eliminar trato" : "Delete deal"}
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-[14px] text-ink-3 mb-4">
                  {prop.city}, {prop.state} {prop.postalCode} • {deal.projectType}
                </div>
                {publishError && <p role="alert" className="mb-3 text-[13px] font-semibold text-crit">{publishError}</p>}
                
                {/* Entity Details (Solo Borrower) */}
                <div className="flex flex-col gap-1 text-[13px] text-ink-2">
                  <div>
                    <span className="font-[700] text-ink uppercase tracking-[0.5px] text-[11px] mr-2">{isEs ? "Prestatario:" : "Borrower:"}</span> 
                    <span className="font-semibold text-ink">{entity?.entityName || "—"}</span> • {entity?.entityType || "—"} • {entity?.status || "—"}
                  </div>
                </div>
              </div>

            </div>
          </div>

          <PropertyGallery loanRequestId={id} property={prop} isEs={isEs} />

          {/* Tarjeta de Finanzas */}
          <div className="rounded-[12px] border border-rule bg-surface p-[24px] shadow-sm">
            <h2 className="mb-[16px] text-[16px] font-[800] text-ink">{isEs ? "Finanzas del trato" : "Deal Financials"}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <div className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-1">{isEs ? "Solicitado" : "Requested"}</div>
                <div className="text-[18px] font-[800] text-ink">{formatCurrency(deal.totalLoanAmountRequested)}</div>
              </div>
              <div>
                <div className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-1">ARV</div>
                <div className="text-[18px] font-[800] text-ink">{formatCurrency(prop.afterRepairValue)}</div>
              </div>
              <div>
                <div className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-1">LTV</div>
                <div className={`text-[18px] font-[800] ${ltv > 75 ? 'text-crit' : 'text-success'}`}>{ltv}%</div>
              </div>
              <div>
                <div className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-1">{isEs ? "Compra" : "Purchase"}</div>
                <div className="text-[15px] font-[700] text-ink">{formatCurrency(deal.purchasePrice)}</div>
              </div>
              <div>
                <div className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3 mb-1">{isEs ? "Remodelación" : "Rehab"}</div>
                <div className="text-[15px] font-[700] text-ink">{formatCurrency(deal.rehabAmount)}</div>
                <div className={`mt-1 text-[11px] font-[700] ${deal.rehabVerified === true ? "text-success" : deal.rehabVerified === false ? "text-crit" : "text-amber"}`}>
                  {deal.rehabVerified === true ? (isEs ? "Validado: correcto" : "Validated: correct") : deal.rehabVerified === false ? (isEs ? "Validado: incorrecto" : "Validated: incorrect") : (isEs ? "Sin validar" : "Not validated")}
                </div>
              </div>
            </div>
          </div>

          {/* Tarjeta de Detalles de Propiedad */}
          <div className="rounded-[12px] border border-rule bg-surface p-[24px] shadow-sm">
            <h2 className="mb-[16px] text-[16px] font-[800] text-ink">{isEs ? "Detalles de la propiedad" : "Property Details"}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="border-b border-surface-2 pb-2">
                <span className="block text-[11px] text-ink-3">{isEs ? "Tipo" : "Type"}</span>
                <span className="text-[13px] font-[600] text-ink">{prop.propertyType || "N/D"}</span>
              </div>
              <div className="border-b border-surface-2 pb-2">
                <span className="block text-[11px] text-ink-3">{isEs ? "Hab / Baños" : "Beds / Baths"}</span>
                <span className="text-[13px] font-[600] text-ink">{prop.bedrooms || "-"} / {prop.bathrooms || "-"}</span>
              </div>
              <div className="border-b border-surface-2 pb-2">
                <span className="block text-[11px] text-ink-3">{isEs ? "Pies Cuadrados" : "Sqft"}</span>
                <span className="text-[13px] font-[600] text-ink">{prop.squareFootage ? `${prop.squareFootage} sqft` : "N/D"}</span>
              </div>
              <div className="border-b border-surface-2 pb-2">
                <span className="block text-[11px] text-ink-3">{isEs ? "Cierre solicitado" : "Requested close"}</span>
                <span className="text-[13px] font-[600] text-ink">{deal.requestedClosingDate ? new Date(deal.requestedClosingDate).toLocaleDateString() : "N/D"}</span>
              </div>
            </div>
            {deal.requestedTimelineNotes && (
              <div className="mt-4">
                <span className="block text-[11px] text-ink-3 mb-1">{isEs ? "Notas del proyecto" : "Project Notes"}</span>
                <p className="text-[13px] text-ink-2 leading-relaxed">{deal.requestedTimelineNotes}</p>
              </div>
            )}
          </div>

          {hasSide && offers}
        </div>

        {/* Columna derecha: documentos si ya existen; si no, las ofertas */}
        <div className="order-last space-y-4 lg:order-none lg:col-span-1">
          {!hasSide && offers}
          {hasDocuments && (
          <details className="group rounded-[12px] border border-rule bg-surface shadow-sm open:bg-surface-2 transition-colors" open>
            <summary className="flex cursor-pointer items-center justify-between p-[16px] text-[14px] font-[800] text-ink list-none [&::-webkit-details-marker]:hidden">
              {isEs ? "Documentos" : "Documents"}
              <span className="transition-transform duration-200 group-open:rotate-180">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </summary>
            <div className="flex flex-col gap-3 p-[0_16px_16px_16px] text-[13px] text-ink-2">
              {deal.status === 'MATCHED' || deal.contract?.id || deal.contractId ? (
                <>
                  <Link href={contractId ? `/borrowerDashboard/contracts/${contractId}` : "/borrowerDashboard/contracts"} className="font-[700] text-accent hover:underline">{isEs ? "Contrato" : "Contract"}</Link>
                  {([
                    ["COMMITMENT_LETTER", isEs ? "Carta de Compromiso" : "Commitment Letter", dp.lockedModal.commitmentTitle, dp.lockedModal.commitmentDesc],
                    ["PROPERTY_INSURANCE", isEs ? "Evidencia de Seguro" : "Evidence of Insurance", dp.lockedModal.insuranceTitle, dp.lockedModal.insuranceDesc],
                  ] as const).map(([cat, label, title, desc]) => docs[cat] ? (
                    <button key={cat} type="button" onClick={() => openDoc(docs[cat].id, docs[cat].originalFileName, false)} className="text-left font-[700] text-accent hover:underline">{label}</button>
                  ) : (
                    <div key={cat} className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(title, desc, false)}>{label}</div>
                  ))}
                  {[isEs ? "Escritura de Garantía" : "Warranty Deed", isEs ? "Escritura de Fideicomiso" : "Deed of Trust", isEs ? "Estado de Liquidación" : "Settlement Statement"].map((label) => (
                    <div key={label} className="text-ink-3">{label} <span className="ml-1 rounded-full bg-surface-2 px-2 py-[1px] text-[10px] font-[700] uppercase">{isEs ? "Próximamente" : "Coming soon"}</span></div>
                  ))}
                </>
              ) : (
                <>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.contractTitle, dp.lockedModal.contractDesc, false)}>{isEs ? "Contrato" : "Contract"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.commitmentTitle, dp.lockedModal.commitmentDesc, false)}>{isEs ? "Carta de Compromiso" : "Commitment Letter"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.insuranceTitle, dp.lockedModal.insuranceDesc, false)}>{isEs ? "Evidencia de Seguro" : "Evidence of Insurance"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.warrantyTitle, dp.lockedModal.warrantyDesc, false)}>{isEs ? "Escritura de Garantía" : "Warranty Deed"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.trustTitle, dp.lockedModal.trustDesc, false)}>{isEs ? "Escritura de Fideicomiso" : "Deed of Trust"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.settlementTitle, dp.lockedModal.settlementDesc, false)}>{isEs ? "Estado de Liquidación" : "Settlement Statement"}</div>
                </>
              )}
            </div>
          </details>
          )}

          {hasComms && (
          <details className="group rounded-[12px] border border-rule bg-surface shadow-sm open:bg-surface-2 transition-colors" open>
            <summary className="flex cursor-pointer items-center justify-between p-[16px] text-[14px] font-[800] text-ink list-none [&::-webkit-details-marker]:hidden">
              {isEs ? "Comunicación / Actividad" : "Communication / Activity"}
              <span className="transition-transform duration-200 group-open:rotate-180">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </summary>
            <div className="flex flex-col gap-3 p-[0_16px_16px_16px] text-[13px] text-ink-2">
              {deal.status === 'MATCHED' ? (
                <>
                  <Link href={lenderCo?.id ? `/borrowerDashboard/messages?lenderCompanyId=${lenderCo.id}` : "/borrowerDashboard/messages"} className="font-[700] text-accent hover:underline">{isEs ? "Textos / Mensajería" : "Texts / Messaging"}</Link>
                  <Link href={`/borrowerDashboard/deals/${deal.id}`} className="font-[700] text-accent hover:underline">{isEs ? "Ofertas y Contraofertas" : "Offers & Counters"}</Link>
                </>
              ) : (
                <>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.textsTitle, dp.lockedModal.textsDesc, false)}>{isEs ? "Textos / Mensajería" : "Texts / Messaging"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.offersTitle, dp.lockedModal.offersDesc, false)}>{isEs ? "Ofertas y Contraofertas" : "Offers & Counters"}</div>
                </>
              )}
            </div>
          </details>
          )}

          {hasContacts && (
          <details className="group rounded-[12px] border border-rule bg-surface shadow-sm open:bg-surface-2 transition-colors" open>
            <summary className="flex cursor-pointer items-center justify-between p-[16px] text-[14px] font-[800] text-ink list-none [&::-webkit-details-marker]:hidden">
              {isEs ? "Contactos del Trato" : "Deal Contacts"}
              <span className="transition-transform duration-200 group-open:rotate-180">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </summary>
            <div className="flex flex-col gap-3 p-[0_16px_16px_16px] text-[13px] text-ink-2">
              {deal.status === 'MATCHED' ? (
                <>
                  <Link href="/borrowerDashboard/contacts" className="font-[700] text-accent hover:underline">{isEs ? "Contacto de Seguro" : "Insurance Contact"}</Link>
                  <Link href="/borrowerDashboard/contacts" className="font-[700] text-accent hover:underline">{isEs ? "Compañía de Títulos" : "Title Company"}</Link>
                  <Link href="/borrowerDashboard/contacts" className="font-[700] text-accent hover:underline">{isEs ? "Contador" : "Bookkeeper"}</Link>
                </>
              ) : (
                <>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.insContactTitle, dp.lockedModal.insContactDesc, false)}>{isEs ? "Contacto de Seguro" : "Insurance Contact"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.titleContactTitle, dp.lockedModal.titleContactDesc, false)}>{isEs ? "Compañía de Títulos" : "Title Company"}</div>
                  <div className="cursor-pointer hover:text-accent" onClick={() => handleItemClick(dp.lockedModal.bkContactTitle, dp.lockedModal.bkContactDesc, false)}>{isEs ? "Contador" : "Bookkeeper"}</div>
                </>
              )}
            </div>
          </details>
          )}

          {/* Deal Analyzer Snapshot */}
          <div className="rounded-[12px] border border-rule bg-surface p-[16px] shadow-sm text-center flex flex-col justify-center min-h-[80px]">
            <div className="text-[11px] font-[800] uppercase tracking-[0.5px] text-ink-3 mb-3">
              {isEs ? "Estado del Trato" : "Deal Snapshot"}
            </div>
            {renderProgressBar(deal.status, quotes.length)}
          </div>
        </div>
      </div>

      {/* Modal Informativo */}
      {infoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-[12px] bg-surface p-6 shadow-lg animate-in zoom-in-95 border border-rule">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            </div>
            <h3 className="mb-2 text-[16px] font-[800] text-ink">{infoModal.title}</h3>
            <p className="mb-6 text-[13px] leading-relaxed text-ink-2">{infoModal.desc}</p>
            <button
              onClick={() => setInfoModal(null)}
              className="w-full rounded-[8px] bg-accent py-2.5 text-[13px] font-[700] text-white transition-colors hover:bg-blue-700 cursor-pointer border-none"
            >
              {dp.lockedModal.gotIt}
            </button>
          </div>
        </div>
      )}
      {confirmDialog}
    </div>
  );
}
