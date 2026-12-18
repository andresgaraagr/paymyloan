"use client";

// Deal Analyzer del dashboard en 5 pasos (handoff UI-02 v1.4, screens 01–06):
// Address · Property Details · Comps · Profit Projections · Borrower Profile, y luego
// la revisión con el Pitch Deck que verán los prestamistas antes de publicar.
// Se publica con la API de siempre (POST /api/borrowers/me/loan-requests + publish);
// lo que la API aún no acepta queda solo en el estado del cliente (README: "Necesita backend").
import { ApiError, apiFetch } from "@/app/lib/apiFetch";
import { useState, useRef, useEffect, useMemo, type FormEvent } from "react";
import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import FileDropzone from "@/app/components/ui/FileDropzone";
import PropertyMap, { loadMaps, type GeocodedAddress } from "@/app/components/ui/PropertyMap";
import { FormMessage } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage, apiErrorFromBody } from "@/app/lib/apiErrors";
import { StepTabs, PlainCard, ActionCard, PreviewToggle } from "./submitDeal/AnalyzerChrome";
import { AddressStep, PropertyStep, CompsStep, ProfitStep, ProfileStep, type SetField } from "./submitDeal/steps";
import PhotoPicker from "./submitDeal/PhotoPicker";
import { clearGuestAddress, readGuestAddress } from "@/app/components/landing/TryItNow";
import LenderPreview from "./submitDeal/LenderPreview";
import { compsQueryAddress, compsQuerySqft, fetchSuggestedComps, mergeSuggestedComps, type SuggestedCompsResult } from "./submitDeal/suggestedComps";
import { INPUT, fill } from "./submitDeal/fields";
import {
  emptyDraft, validateStep, stepsDone, loanFromParts, toLoanRequestPayload, dealFingerprint, num, known, PROP_TYPE_ENUM,
  type DealDraft, type Photo, type StepErrors, type PropTypeEnum,
} from "./submitDeal/analyzerModel";

const REVIEW = 6;

/** El mensaje traducido más el código y el texto en inglés que manda el back. */
function dealErrorText(prefix: string, dict: Parameters<typeof apiErrorMessage>[0], err: unknown): string {
  const translated = apiErrorMessage(dict, err);
  let detail = "";
  if (err instanceof ApiError) {
    const code = err.code && err.code !== "UNKNOWN" ? err.code : "";
    const msg = err.message.trim();
    detail = [code, msg].filter(Boolean).join(": ");
  }
  const body = detail ? `${translated} (${detail})` : translated;
  return `${prefix} ${body}`.trim();
}

function fileFromPhoto(p: Photo): File {
  const type = p.blob.type || (/\.png$/i.test(p.name) ? "image/png" : /\.webp$/i.test(p.name) ? "image/webp" : "image/jpeg");
  return new File([p.blob], p.name, { type });
}
// Pose de Lendy por paso (índices de POSES en AnalyzerChrome): 5 variaciones apuntando y Scout en la revisión.
const POSE_BY_STEP = [0, 1, 2, 4, 5, 3];
const PROPERTY_RESET_FIELDS = ["beds", "baths", "sqft", "yearBuilt", "lotSize", "sale", "rent", "propertyType"] as const;

export default function SubmitDealView() {
  const { t, lang, userRoles } = useSite();
  const canFetchComps = userRoles.includes("BORROWER");
  const sd = t.submitDeal;
  const c = t.dealAnalyzer;

  const [step, setStep] = useState(1);
  const [view, setView] = useState<"borrower" | "lender">("borrower");
  const [draft, setD] = useState<DealDraft>(emptyDraft);
  // El monto solicitado no se edita: siempre compra + remodelación.
  const d = useMemo(() => ({ ...draft, loan: loanFromParts(draft) }), [draft]);
  useEffect(() => {
    const saved = readGuestAddress();
    if (!saved) return;
    // sessionStorage solo existe tras hidratar: leerlo en el render rompería la hidratación del SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setD((prev) => (prev.address.trim() ? prev : { ...prev, address: saved }));
    clearGuestAddress();
  }, []);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<StepErrors>({});
  const [topError, setTopError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [fileWarning, setFileWarning] = useState<string | null>(null);
  const [submission, setSubmission] = useState<{ id: string; fingerprint: string; published: boolean; filesUploaded: boolean } | null>(null);
  const submitLock = useRef(false);
  const [files, setFiles] = useState<File[]>([]);
  const [lookupFilled, setLookupFilled] = useState(false);

  // Referencias siempre actualizadas para llamadas asíncronas (RentCast / geocoding).
  const dRef = useRef(d);
  useEffect(() => { dRef.current = d; }, [d]);
  const photosRef = useRef(photos);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const touched = useRef(new Set<string>()); // campos que el usuario editó: RentCast no los pisa
  const rcType = useRef<string | null>(null);
  const rcMarket = useRef("");

  const set: SetField = (k, v) => {
    touched.current.add(k);
    setTopError("");
    setErrors((prev) => {
      if (!(k in prev)) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
    setD((prev) => {
      const next = { ...prev, [k]: v };
      if (k === "status" && v === "owned" && !touched.current.has("purchase") && !prev.purchase.trim() && rcMarket.current) {
        next.purchase = rcMarket.current;
      }
      return next;
    });
  };

  // ---- Autollenado RentCast (vía back): datos de la propiedad, ARV o valor de mercado, renta y costo de remodelación. ----
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [submittedAddress, setSubmittedAddress] = useState("");
  const [lookupTrigger, setLookupTrigger] = useState(0);
  const lastQuery = useRef("");

  const lookupAddress = async (query: string) => {
    const q = query.trim();
    const key = q.toLowerCase().replace(/\s+/g, " ");
    if (q.length < 10 || key === lastQuery.current) return;
    lastQuery.current = key;
    setIsLookingUp(true);
    try {
      const res = await apiFetch(`${API_ROUTES.borrowers.propertyLookup}?address=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(String(res.status));
      const r = (await res.json()).data;
      if (!r) throw new Error("Respuesta vacía de propertyLookup");
      const free = (f: string) => !touched.current.has(f);
      const str = (v: unknown) => (v == null ? "" : String(v));
      rcType.current = r.propertyType ?? null;
      const typeIdx = r.propertyType ? PROP_TYPE_ENUM.indexOf(r.propertyType as PropTypeEnum) : -1;
      const moneyOrEmpty = (v: unknown) => {
        if (v == null || v === "") return "";
        const n = typeof v === "number" ? v : Number(v);
        return Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : "";
      };
      const arv = moneyOrEmpty(r.afterRepairValue);
      const market = moneyOrEmpty(r.estimatedMarketValue);
      const marketPositive = (() => {
        const n = num(market);
        return known(n) && n > 0 ? String(Math.round(n)) : "";
      })();
      rcMarket.current = marketPositive;
      // Los campos que el usuario no editó se reemplazan siempre (incluso por vacío): son de la propiedad anterior.
      setD((prev) => ({
        ...prev,
        city: free("city") ? r.city || prev.city : prev.city,
        state: free("state") ? r.state || prev.state : prev.state,
        zip: free("zip") ? r.postalCode || prev.zip : prev.zip,
        beds: free("beds") ? str(r.bedrooms) : prev.beds,
        baths: free("baths") ? str(r.bathrooms) : prev.baths,
        sqft: free("sqft") ? str(r.squareFootage) : prev.sqft,
        yearBuilt: free("yearBuilt") ? str(r.yearBuilt) : prev.yearBuilt,
        lotSize: free("lotSize") ? str(r.lotSize) : prev.lotSize,
        sale: free("sale") ? (arv || market) : prev.sale,
        purchase: free("purchase") && prev.status === "owned" && marketPositive ? marketPositive : prev.purchase,
        rehab: free("rehab") ? moneyOrEmpty(r.estimatedRepairCost) : prev.rehab,
        rent: free("rent") ? moneyOrEmpty(r.estimatedRent) : prev.rent,
        propertyType: free("propertyType") && typeIdx >= 0 ? typeIdx : prev.propertyType,
      }));
      setLookupFilled([r.bedrooms, r.bathrooms, r.squareFootage, r.yearBuilt, r.lotSize, r.estimatedRepairCost, r.afterRepairValue, r.estimatedMarketValue, r.estimatedRent].some((v) => v != null && v !== ""));
    } catch (err) {
      console.warn("propertyLookup error:", err);
      lastQuery.current = ""; // permite reintentar si falla
    } finally {
      setIsLookingUp(false);
    }
  };

  // El estado solo cuenta si ya hay ciudad o zip; solo con la calle sería una consulta engañosa.
  const fullAddress = () => [d.address, d.city, (d.city || d.zip) && d.state, d.zip].filter(Boolean).join(", ");

  // Botón "View on map": dispara PropertyMap (Geocoding + Street View) y RentCast al mismo tiempo.
  const handleViewProperty = () => {
    const q = fullAddress().trim();
    if (q.length < 10) return;
    const isNew = q.toLowerCase().replace(/\s+/g, " ") !== submittedAddress.trim().toLowerCase().replace(/\s+/g, " ");
    if (isNew) {
      PROPERTY_RESET_FIELDS.forEach((f) => touched.current.delete(f));
      rcType.current = null;
      rcMarket.current = "";
      lastQuery.current = "";
      setLookupFilled(false);
      setD((prev) => ({ ...prev, beds: "", baths: "", sqft: "", yearBuilt: "", lotSize: "", sale: "", rent: "", propertyType: null }));
    }
    setSubmittedAddress(q);
    setLookupTrigger((prev) => prev + 1);
    // Si ya hay ciudad y zip, consultamos RentCast directo; si faltan, esperamos a que PropertyMap geocodifique.
    if (d.city.trim() && d.zip.trim()) lookupAddress(q);
  };

  const handleGeocode = (geo: GeocodedAddress) => {
    const cur = dRef.current;
    const hadCityAndZip = Boolean(cur.city.trim() && cur.zip.trim());
    const nextCity = !touched.current.has("city") && geo.city ? geo.city : cur.city;
    const nextState = !touched.current.has("state") && geo.state ? geo.state : cur.state;
    const nextZip = !touched.current.has("zip") && geo.zip ? geo.zip : cur.zip;
    setD((prev) => ({ ...prev, city: nextCity || prev.city, state: nextState || prev.state, zip: nextZip || prev.zip }));
    if (!hadCityAndZip) {
      const normalized = [geo.street || cur.address, nextCity, nextState, nextZip].filter(Boolean).join(", ");
      if (normalized.length >= 10) lookupAddress(normalized);
    }
  };

  // ---- Sugerencias de Google Places con dropdown propio (AutocompleteService clásico). ----
  const [suggestions, setSuggestions] = useState<{ id: string; text: string }[]>([]);
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const places = useRef<{ g: any; svc: any; det: any; token: any } | null>(null);
  const sugTimer = useRef<NodeJS.Timeout | null>(null);
  const pendingQuery = useRef<string | null>(null);

  const suggest = (val: string) => {
    if (sugTimer.current) clearTimeout(sugTimer.current);
    if (val.trim().length < 4) {
      pendingQuery.current = null;
      return setSuggestions([]);
    }
    if (!places.current) {
      pendingQuery.current = val;
      return setSuggestions([]);
    }
    pendingQuery.current = null;
    sugTimer.current = setTimeout(() => {
      places.current?.svc.getPlacePredictions(
        { input: val, types: ["address"], componentRestrictions: { country: "us" }, sessionToken: places.current.token },
        (r: any[] | null, status: string) => {
          if (status !== "OK" && status !== "ZERO_RESULTS") console.warn("Places autocomplete status:", status);
          setSuggestions((r ?? []).map((x) => ({ id: x.place_id, text: x.description })));
        },
      );
    }, 250);
  };

  useEffect(() => {
    if (step !== 1 || places.current) return;
    let cancelled = false;
    (async () => {
      try {
        await loadMaps();
        const g = (window as any).google.maps;
        await g.importLibrary("places");
        if (cancelled) return;
        places.current = {
          g,
          svc: new g.places.AutocompleteService(),
          det: new g.places.PlacesService(document.createElement("div")),
          token: new g.places.AutocompleteSessionToken(),
        };
        if (pendingQuery.current && pendingQuery.current.trim().length >= 4) suggest(pendingQuery.current);
      } catch (e) {
        console.warn("Places autocomplete no disponible:", e);
      }
    })();
    return () => { cancelled = true; };
  }, [step]);

  useEffect(() => () => { if (sugTimer.current) clearTimeout(sugTimer.current); }, []);

  const pickSuggestion = (id: string) => {
    if (sugTimer.current) clearTimeout(sugTimer.current);
    pendingQuery.current = null;
    setSuggestions([]);
    const pl = places.current;
    if (!pl) return;
    pl.det.getDetails({ placeId: id, fields: ["address_components", "formatted_address"], sessionToken: pl.token }, (place: any) => {
      pl.token = new pl.g.places.AutocompleteSessionToken();
      if (!place?.address_components) return;
      const get = (type: string, short = false) => { const x = place.address_components.find((y: any) => y.types.includes(type)); return (short ? x?.short_name : x?.long_name) ?? ""; };
      const street = [get("street_number"), get("route")].filter(Boolean).join(" ");
      PROPERTY_RESET_FIELDS.forEach((f) => touched.current.delete(f));
      ["city", "state", "zip"].forEach((f) => touched.current.delete(f));
      setErrors({});
      setTopError("");
      setLookupFilled(false);
      const city = get("locality") || get("sublocality") || get("administrative_area_level_2");
      const state = get("administrative_area_level_1", true);
      const zip = get("postal_code");
      setD((prev) => ({ ...prev, address: street || prev.address, city, state: state || prev.state, zip }));
      // RentCast al elegir la sugerencia; el mapa se muestra igual que al presionar "View on map".
      const full = [street, city, state, zip].filter(Boolean).join(", ");
      lookupAddress(full);
      setSubmittedAddress(full);
      setLookupTrigger((prev) => prev + 1);
    });
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // ---- Comps sugeridos (GET /api/borrowers/me/property-comps). Solo rol BORROWER. ----
  const [suggested, setSuggested] = useState<SuggestedCompsResult | "loading" | null>(null);
  const [compsTry, setCompsTry] = useState(0);
  const suggestKey = useRef("");
  const retryComps = () => setCompsTry((n) => n + 1);
  const compAddress = d.address;
  const compCity = d.city;
  const compState = d.state;
  const compZip = d.zip;
  const compSqft = d.sqft;
  useEffect(() => {
    if (step !== 3) return;
    const address = compsQueryAddress({ address: compAddress, city: compCity, state: compState, zip: compZip });
    const squareFootage = compsQuerySqft(compSqft);
    const key = `${canFetchComps ? 1 : 0}|${address.toLowerCase()}|${squareFootage ?? ""}|${compsTry}`;
    if (key === suggestKey.current) return;
    let cancelled = false;
    const previous = dRef.current.comps;
    setSuggested("loading");
    // No dejar listados de la consulta anterior mientras llega la nueva. Los manuales se quedan.
    setD((prev) => ({ ...prev, comps: prev.comps.filter((c) => c.source === "manual") }));
    (async () => {
      const res = await fetchSuggestedComps({ address, squareFootage, canFetch: canFetchComps });
      if (cancelled) return;
      suggestKey.current = key;
      setSuggested(res);
      const incoming = res.status === "ok" ? res.comps : [];
      setD((prev) => ({
        ...prev,
        comps: mergeSuggestedComps(
          [...previous.filter((c) => c.source === "suggested"), ...prev.comps.filter((c) => c.source === "manual")],
          incoming,
        ),
      }));
    })();
    return () => { cancelled = true; };
  }, [step, canFetchComps, compsTry, compAddress, compCity, compState, compZip, compSqft]);

  // ---- Navegación con validación por paso (errores en línea) ----
  const focusFirstError = () => {
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>("[data-analyzer] [aria-invalid='true']");
      el?.focus();
    });
  };
  const scrollTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  const goTo = (n: number) => {
    setErrors({});
    setTopError("");
    setStep(n);
    scrollTop();
  };
  const handleNext = () => {
    if (step >= REVIEW) return;
    const errs = validateStep(step, d, c.errors);
    if (step === 2 && photos.length === 0) errs.photo = c.errors.photo;
    if (Object.keys(errs).length) {
      setView("borrower");
      setErrors(errs);
      setTopError(c.errors.fixBelow);
      focusFirstError();
      return;
    }
    if (step === 5) setView("borrower");
    goTo(step + 1);
  };
  const handlePrev = () => { if (step > 1) goTo(step - 1); };
  const prevent = (e: FormEvent) => e.preventDefault();

  // ---- Envío al back: mismos endpoints y flujo (multipart si hay archivos, luego publish) ----
  const formFingerprint = dealFingerprint(
    d,
    photos.map((p) => ({ id: p.id, name: p.name, size: p.size })),
    files.map((f) => ({ name: f.name, size: f.size, lastModified: f.lastModified })),
  );
  const matched = submission?.fingerprint === formFingerprint ? submission : null;

  const resetDeal = () => {
    photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    setSubmission(null);
    setD(emptyDraft());
    setPhotos([]);
    setFiles([]);
    setPostError(null);
    setFileWarning(null);
    setErrors({});
    setTopError("");
    setLookupFilled(false);
    setStep(1);
    setView("borrower");
    touched.current.clear();
    rcType.current = null;
    lastQuery.current = "";
    suggestKey.current = "";
  };

  const handlePostDeal = async (isDraft = false) => {
    if (submitLock.current) return;
    if (matched?.published) return;
    if (isDraft && matched) return;
    setPostError(null);
    setFileWarning(null);
    for (const n of [1, 2, 4, 5]) {
      const errs = validateStep(n, d, c.errors);
      if (n === 2 && photos.length === 0) errs.photo = c.errors.photo;
      if (Object.keys(errs).length) {
        setStep(n);
        setView("borrower");
        setErrors(errs);
        setTopError(c.errors.fixBelow);
        focusFirstError();
        return;
      }
    }
    const upload = [...photos.map(fileFromPhoto), ...files];
    if (upload.length > 10) {
      setPostError(fill(sd.review.tooManyFiles, { n: upload.length }));
      return;
    }
    submitLock.current = true;
    setIsSubmitting(true);
    let record = matched;
    try {
      const payload = toLoanRequestPayload(d, { lookupPropertyType: rcType.current, propertyTypeTouched: touched.current.has("propertyType"), now: Date.now() });
      let dealId = record?.id;
      if (!dealId) {
        const createRes = await apiFetch(API_ROUTES.borrowers.meLoanRequests, { method: "POST", body: JSON.stringify(payload) });
        const createJson = await createRes.json().catch(() => ({}));
        if (!createRes.ok) {
          console.error("Crear loan request:", createRes.status, createJson);
          throw apiErrorFromBody(createJson, createRes.status);
        }
        dealId = createJson.data?.id as string | undefined;
        if (!dealId) throw apiErrorFromBody(createJson, createRes.status, sd.review.publishError);
        record = { id: dealId, fingerprint: formFingerprint, published: false, filesUploaded: upload.length === 0 };
        setSubmission(record);
      }
      if (!dealId || !record) throw apiErrorFromBody({}, 0, sd.review.publishError);
      let filesUploaded = record.filesUploaded || upload.length === 0;
      let fileWarningText: string | null = null;
      if (upload.length && !filesUploaded) {
        const fd = new FormData();
        upload.forEach((f) => fd.append("files", f));
        const docRes = await apiFetch(API_ROUTES.documents.byLoanRequest(dealId), { method: "POST", body: fd });
        if (!docRes.ok) {
          const docJson = await docRes.json().catch(() => ({}));
          console.warn("Subir documentos:", docRes.status, docJson);
          fileWarningText = dealErrorText(isDraft ? sd.review.filesLaterDraft : sd.review.filesLaterPublished, t.apiErrors, apiErrorFromBody(docJson, docRes.status));
        } else {
          filesUploaded = true;
        }
      }
      if (!isDraft) {
        const pubRes = await apiFetch(API_ROUTES.borrowers.publishLoanRequest(dealId), { method: "POST" });
        if (!pubRes.ok) {
          const pubJson = await pubRes.json().catch(() => ({}));
          console.error("Publicar loan request:", pubRes.status, pubJson);
          setSubmission({ ...record, filesUploaded, published: false });
          throw apiErrorFromBody(pubJson, pubRes.status, sd.review.publishError);
        }
        setSubmission({ ...record, filesUploaded, published: true });
      } else {
        setSubmission({ ...record, filesUploaded, published: false });
      }
      setFileWarning(fileWarningText);
    } catch (error) {
      console.error(error);
      const prefix = record && !isDraft ? sd.review.createdNotPublished : sd.review.postError;
      setPostError(dealErrorText(prefix, t.apiErrors, error));
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  const shownFileWarning = !submission || submission.fingerprint === formFingerprint ? fileWarning : null;
  const done = stepsDone(d, photos.length);
  const isReview = step === REVIEW;
  const stepName = isReview ? c.reviewStepName : c.steps[step - 1];
  const mode = view === "lender" || isReview ? c.modeLender : c.modeBorrower;
  const showDeck = view === "lender" || isReview;
  const guide = c.guide[step - 1];
  const stepProps = { d, set, errors, c };

  const addressInput = ({ id, describedBy, invalid }: { id: string; describedBy: string | undefined; invalid: boolean }) => (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <input
          id={id}
          type="text"
          autoComplete="off"
          aria-autocomplete="list"
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          placeholder={c.address.placeholder}
          value={d.address}
          onChange={(e) => { set("address", e.target.value); suggest(e.target.value); }}
          onFocus={() => { if (d.address.trim().length >= 4 && suggestions.length === 0) suggest(d.address); }}
          onBlur={() => { if (sugTimer.current) clearTimeout(sugTimer.current); setSuggestions([]); }}
          className={INPUT}
        />
        {suggestions.length > 0 && (
          <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-rule bg-surface shadow-lg">
            {suggestions.map((x) => (
              <li key={x.id} onMouseDown={(e) => { e.preventDefault(); pickSuggestion(x.id); }} className="cursor-pointer px-3 py-2 text-[13px] text-ink hover:bg-accent-soft">
                {x.text.replace(/, USA$/, "")}
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={handleViewProperty}
        disabled={isLookingUp || fullAddress().trim().length < 10}
        className="shrink-0 cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLookingUp ? c.address.looking : c.address.viewBtn}
      </button>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 items-start justify-center px-4 py-6 sm:p-9">
        <div data-analyzer className={`w-full min-w-0 ${showDeck ? "max-w-[1040px]" : "max-w-[880px]"}`}>
          {/* Encabezado. El interruptor de vista es solo una vista previa local; el cambio de panel
              prestatario/prestamista (DashboardSwitcher, usuarios duales) sigue en el header del dashboard. */}
          <div className="mb-5 flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="mb-1 text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">{c.title}</h1>
              <p className="text-[13px] font-medium text-ink-2">
                {isReview
                  ? fill(c.reviewLine, { mode })
                  : fill(c.stepLine, { current: step, total: c.steps.length, stepName, mode })}
              </p>
              <p className="mt-1 max-w-[640px] text-[13px] text-ink-2">{c.intro}</p>
            </div>
            {!isReview && (
              <PreviewToggle label={c.view.label} borrower={c.view.borrower} lender={c.view.lender} value={view} onChange={setView} />
            )}
          </div>

          <StepTabs steps={c.steps} current={step} label={c.stepsLabel} doneLabel={c.stepDone} done={done} />
          {t.uiV15.vault.gate && <p className="mb-4 text-[12px] text-ink-3">{t.uiV15.vault.gate}</p>}

          {topError && (
            <div role="alert" className="mb-4 rounded-lg border border-crit/30 bg-crit-soft px-3.5 py-2.5 text-[12.5px] font-semibold text-crit">
              {topError}
            </div>
          )}

          {/* Paso 1 siempre montado (oculto fuera del paso) para no perder el mapa ni las sugerencias. */}
          <form noValidate onSubmit={prevent} hidden={step !== 1 || showDeck}>
            <AddressStep
              {...stepProps}
              addressInput={addressInput}
              mapSlot={lookupTrigger > 0 ? <div className="mt-4"><PropertyMap address={submittedAddress} trigger={lookupTrigger} onGeocode={handleGeocode} /></div> : null}
            />
          </form>

          {!showDeck && step === 2 && (
            <form noValidate onSubmit={prevent}>
              <PropertyStep {...stepProps} lookupNote={lookupFilled} photos={
                <div>
                  <PhotoPicker photos={photos} onChange={setPhotos} c={c} />
                  {errors.photo && <p className="mt-2 text-[13px] font-semibold text-crit" role="alert">{errors.photo}</p>}
                  <div className="mt-5">
                    <div className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.7px] text-ink-2">{sd.review.photosTitle}</div>
                    <FileDropzone files={files} onChange={setFiles} isEs={lang === "es"} disabled={isSubmitting} />
                  </div>
                </div>
              } />
            </form>
          )}
          {!showDeck && step === 3 && <CompsStep {...stepProps} lang={lang} suggested={suggested} onRetry={retryComps} />}
          {!showDeck && step === 4 && (
            <form noValidate onSubmit={prevent}>
              <ProfitStep {...stepProps} x={sd.exitCosts} />
            </form>
          )}
          {!showDeck && step === 5 && (
            <form noValidate onSubmit={prevent}>
              <ProfileStep {...stepProps} />
            </form>
          )}

          {view === "lender" && !isReview && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent-soft px-3.5 py-2.5">
                <p className="min-w-0 text-[12.5px] text-ink">{fill(c.view.previewNote, { step: stepName })}</p>
                <button type="button" onClick={() => setView("borrower")} className="shrink-0 rounded-lg border border-rule-strong bg-surface px-3 py-1.5 text-[12px] font-bold text-ink hover:border-accent">
                  {c.view.editStep}
                </button>
              </div>
              <LenderPreview d={d} photos={photos} c={c} lang={lang} />
            </div>
          )}

          {isReview && (
            <div className="space-y-5">
              <p className="text-[13px] text-ink-2">{c.review.sub}</p>
              <LenderPreview d={d} photos={photos} c={c} lang={lang} />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-success/40 bg-success-soft p-4">
                  <h3 className="text-[14px] font-bold text-ink">✓ {c.review.savedTitle}</h3>
                  <p className="mt-1 text-[12.5px] leading-[1.5] text-ink">{c.review.savedItems}</p>
                </div>
                <div className="rounded-xl border border-amber/40 bg-amber-soft p-4">
                  <h3 className="text-[14px] font-bold text-ink">{c.review.previewTitle}</h3>
                  <p className="mt-1 text-[12.5px] leading-[1.5] text-ink">{c.review.previewItems}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-accent/30 bg-accent-soft p-3.5 sm:p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-white">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3C4.5 3 1.5 8 1.5 8s3 5 6.5 5 6.5-5 6.5-5-3-5-6.5-5z" stroke="#fff" strokeWidth="1.3" /><circle cx="8" cy="8" r="2" fill="#fff" /></svg>
                </div>
                <div className="text-[13px] leading-[1.6] text-ink">
                  <strong className="font-bold">{c.review.visTitle}</strong>
                  <br />
                  <span className="text-[11.5px] text-ink-2">{c.review.visSub}</span>
                </div>
              </div>

              <PlainCard title={sd.review.title}>
                {postError && <FormMessage type="error" className="mb-3">{postError}</FormMessage>}
                {shownFileWarning && <FormMessage type="warning" className="mb-3">{shownFileWarning}</FormMessage>}
                <button
                  type="button"
                  onClick={() => handlePostDeal(false)}
                  disabled={isSubmitting || Boolean(matched?.published)}
                  className="w-full cursor-pointer rounded-lg bg-accent p-3.5 text-[15px] font-extrabold tracking-tight text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? sd.review.processing : matched?.published ? sd.review.publishedState : sd.review.btnPost}
                </button>
                <button
                  type="button"
                  onClick={() => handlePostDeal(true)}
                  disabled={isSubmitting || Boolean(matched)}
                  className="mt-3 w-full cursor-pointer rounded-lg border border-rule-strong bg-surface-2 p-3.5 text-[15px] font-extrabold tracking-tight text-ink-2 transition-colors hover:bg-rule disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? sd.review.processing : matched?.published ? sd.review.publishedState : matched ? sd.review.savedState : sd.review.btnDraft}
                </button>
                {submission && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <Link href={`/borrowerDashboard/deals/${submission.id}`} className="flex-1 rounded-lg border border-rule-strong bg-surface px-4 py-2.5 text-center text-[13px] font-bold text-ink no-underline hover:border-accent">
                      {sd.review.viewDeal}
                    </Link>
                    <button type="button" onClick={resetDeal} className="flex-1 rounded-lg border border-rule-strong bg-surface px-4 py-2.5 text-[13px] font-bold text-ink hover:border-accent">
                      {sd.review.anotherDeal}
                    </button>
                  </div>
                )}
                <div className="mt-2.5 whitespace-pre-line text-center text-[11px] leading-[1.6] text-ink-2">{sd.review.postNote}</div>
              </PlainCard>
            </div>
          )}

          <ActionCard
            step={step}
            pose={POSE_BY_STEP[step - 1]}
            title={guide.title}
            line={guide.line}
            backLabel={sd.actions.back}
            nextLabel={step < 5 ? fill(c.next, { step: c.steps[step] }) : c.reviewDraft}
            onBack={handlePrev}
            onNext={handleNext}
            showBack={step > 1}
            showNext={!isReview}
            lendyAlt={isReview ? c.lendyScoutAlt : c.lendyAlt}
          />
        </div>
      </div>
    </div>
  );
}
