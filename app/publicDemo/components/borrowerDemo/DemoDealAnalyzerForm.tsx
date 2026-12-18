"use client";

// Demo público del Deal Analyzer: reutiliza los 5 pasos + Pitch Deck de SubmitDealView.tsx,
// con Google Places + PropertyMap (Street View / fachada) y consultas RentCast (lookup y comps)
// en modo seguro (fetch directo sin redirigir a /login ante 401, ni escrituras al backend).
import { useState, useRef, useEffect, useMemo, type FormEvent } from "react";
import Link from "next/link";
import { useBorrowerTour } from "@/app/publicDemo/context/borrowerDemo/BorrowerTourProvider";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import FileDropzone from "@/app/components/ui/FileDropzone";
import PropertyMap, { loadMaps, type GeocodedAddress } from "@/app/components/ui/PropertyMap";
import { StepTabs, PlainCard, ActionCard, PreviewToggle } from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/AnalyzerChrome";
import { AddressStep, PropertyStep, CompsStep, ProfitStep, ProfileStep, type SetField } from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/steps";
import PhotoPicker from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/PhotoPicker";
import LenderPreview from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/LenderPreview";
import { INPUT, fill } from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/fields";
import {
  emptyDraft, validateStep, stepsDone, loanFromParts, num, known, PROP_TYPE_ENUM,
  type DealDraft, type Photo, type StepErrors, type PropTypeEnum,
} from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/analyzerModel";
import {
  compsQueryAddress, compsQuerySqft, propertyCompsUrl, mapRentcastListings, mergeSuggestedComps,
  type SuggestedCompsResult, type SuggestedCompsUnavailableReason,
} from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/suggestedComps";
import { readGuestAddress } from "@/app/components/landing/TryItNow";

const REVIEW = 6;
const POSE_BY_STEP = [0, 1, 2, 4, 5, 3];
const PROPERTY_RESET_FIELDS = ["beds", "baths", "sqft", "yearBuilt", "lotSize", "sale", "rent", "propertyType"] as const;
const MAX_DEMO_ATTEMPTS = 3;
const COOLDOWN_SECONDS = 60;

type PlacePrediction = { place_id: string; description: string };
type AddressComponent = { long_name: string; short_name: string; types: string[] };
type PlacesHandles = {
  AutocompleteSessionToken: new () => object;
  svc: {
    getPlacePredictions(
      req: { input: string; types: string[]; componentRestrictions: { country: string }; sessionToken: object },
      cb: (r: PlacePrediction[] | null, status: string) => void,
    ): void;
  };
  det: {
    getDetails(
      req: { placeId: string; fields: string[]; sessionToken: object },
      cb: (place: { address_components?: AddressComponent[]; formatted_address?: string } | null) => void,
    ): void;
  };
  token: object;
};

type PropertyLookupData = {
  city?: string;
  state?: string;
  postalCode?: string;
  bedrooms?: number | string | null;
  bathrooms?: number | string | null;
  squareFootage?: number | string | null;
  yearBuilt?: number | string | null;
  lotSize?: number | string | null;
  afterRepairValue?: number | string | null;
  estimatedMarketValue?: number | string | null;
  estimatedRepairCost?: number | string | null;
  estimatedRent?: number | string | null;
  propertyType?: string | null;
};

/** Si el usuario escribió "412 Oak St, Dallas, TX 75201", extrae ciudad/estado/ZIP sin alterar el campo dirección. */
function parseCityStateZip(raw: string): { city: string; state: string; zip: string } | null {
  const m = raw.match(/,\s*([^,]+?),\s*([A-Za-z]{2})\s+(\d{5}(?:-\d{4})?)\s*$/);
  if (!m) return null;
  return { city: m[1].trim(), state: m[2].toUpperCase(), zip: m[3] };
}

/** Trato de ejemplo claramente ficticio (123 Sample St): nunca finge valuar una dirección real del usuario. */
function buildSampleDraft(market: string, bio: string): DealDraft {
  return {
    ...emptyDraft(),
    address: "123 Sample St",
    city: "Sample City",
    state: "TX",
    zip: "75201",
    status: "contract",
    plan: "flip",
    beds: "3",
    baths: "2",
    sqft: "1650",
    yearBuilt: "1988",
    lotSize: "6000",
    propertyType: 0,
    comps: [
      {
        id: "demo-comp-1",
        source: "manual",
        address: "456 Example Ave, Sample City, TX 75201",
        beds: "3",
        baths: "2",
        sqft: "1620",
        miles: "0.4",
        dom: "18",
        soldDate: "2026-10-15",
        listedDate: "",
        removedDate: "",
        status: "",
        price: "262000",
        use: true,
      },
      {
        id: "demo-comp-2",
        source: "manual",
        address: "789 Demo Ln, Sample City, TX 75201",
        beds: "3",
        baths: "2",
        sqft: "1700",
        miles: "0.6",
        dom: "24",
        soldDate: "2026-09-28",
        listedDate: "",
        removedDate: "",
        status: "",
        price: "258000",
        use: true,
      },
    ],
    purchase: "145000",
    rehab: "35000",
    sale: "260000",
    rate: "11",
    points: "2",
    months: "9",
    coverage: "rehab",
    mode: "draws",
    closingCosts: "4500",
    holdingMonthly: "1200",
    sellingPct: "6",
    market,
    bio,
    strategies: { flip: true, brrrr: false, refi: false },
  };
}

function readAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

function compsErrorReason(status: number, code?: string): SuggestedCompsUnavailableReason {
  if (status === 401 || status === 403) return "not_borrower";
  if (status === 503 || code === "RENTCAST_NOT_CONFIGURED") return "not_configured";
  if (status === 502 || code === "RENTCAST_ERROR") return "rentcast_error";
  if (status === 400 || code === "VALIDATION_ERROR") return "validation";
  return "request_failed";
}

export default function DemoDealAnalyzerForm() {
  const { currentStep, endDemo } = useBorrowerTour();
  const { t, lang } = useSite();
  const sd = t.submitDeal;
  const c = t.dealAnalyzer;
  const demo = c.demo;

  const [freeStep, setFreeStep] = useState(1);
  const [freeView, setFreeView] = useState<"borrower" | "lender">("borrower");
  const [draft, setD] = useState<DealDraft>(emptyDraft);
  const [isSample, setIsSample] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<StepErrors>({});
  const [topError, setTopError] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupFilled, setLookupFilled] = useState(false);
  const [lookupNote, setLookupNote] = useState<string | null>(null);
  const [cooldownTime, setCooldownTime] = useState(0);
  const [submittedAddress, setSubmittedAddress] = useState("");
  const [lookupTrigger, setLookupTrigger] = useState(0);

  // Mientras el tour está activo (currentStep >= 0), el paso se sincroniza sin setState en efectos.
  const tourStep =
    currentStep < 0
      ? null
      : currentStep <= 2
        ? 1
        : currentStep === 3
          ? 2
          : currentStep === 4
            ? 3
            : currentStep === 5
              ? 4
              : REVIEW;
  const step = tourStep ?? freeStep;
  const view = tourStep !== null ? "borrower" : freeView;

  const d = useMemo(() => ({ ...draft, loan: loanFromParts(draft) }), [draft]);

  const dRef = useRef(d);
  useEffect(() => { dRef.current = d; }, [d]);
  const photosRef = useRef(photos);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const touched = useRef(new Set<string>());
  const rcMarket = useRef("");
  const lastQuery = useRef("");
  const searchAttempts = useRef(0);

  useEffect(() => {
    if (cooldownTime <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownTime((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) searchAttempts.current = 0;
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownTime]);

  // ---- Autollenado RentCast (fetch directo sin apiFetch: 401 nunca redirige a /login) ----
  const lookupAddress = async (query: string) => {
    const q = query.trim();
    const key = q.toLowerCase().replace(/\s+/g, " ");
    if (q.length < 10 || key === lastQuery.current) return;

    if (cooldownTime > 0) {
      setLookupNote(fill(demo.cooldownNote, { seconds: cooldownTime }));
      return;
    }
    if (searchAttempts.current >= MAX_DEMO_ATTEMPTS) {
      setCooldownTime(COOLDOWN_SECONDS);
      setLookupNote(fill(demo.cooldownNote, { seconds: COOLDOWN_SECONDS }));
      return;
    }

    const token = readAccessToken();
    if (!token) {
      // El endpoint /api/borrowers/me/property-lookup exige rol BORROWER: evitamos un 401 ruidoso en consola.
      setLookupNote(demo.lookupAuthNote);
      return;
    }

    searchAttempts.current += 1;
    lastQuery.current = key;
    setIsLookingUp(true);
    setLookupNote(null);
    try {
      const res = await fetch(`${API_ROUTES.borrowers.propertyLookup}?address=${encodeURIComponent(q)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        lastQuery.current = "";
        setLookupNote(demo.lookupAuthNote);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { data?: PropertyLookupData };
      const r = json.data;
      if (!r) throw new Error("Empty propertyLookup response");

      const free = (f: string) => !touched.current.has(f);
      const str = (v: unknown) => (v == null ? "" : String(v));
      const typeIdx = r.propertyType ? PROP_TYPE_ENUM.indexOf(r.propertyType as PropTypeEnum) : -1;
      const moneyOrEmpty = (v: unknown) => {
        if (v == null || v === "") return "";
        const n = typeof v === "number" ? v : Number(v);
        return Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : "";
      };
      const arv = moneyOrEmpty(r.afterRepairValue);
      const market = moneyOrEmpty(r.estimatedMarketValue);
      const marketNum = num(market);
      const marketPositive = known(marketNum) && marketNum > 0 ? String(Math.round(marketNum)) : "";
      rcMarket.current = marketPositive;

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
      setLookupFilled(
        [r.bedrooms, r.bathrooms, r.squareFootage, r.yearBuilt, r.lotSize, r.estimatedRepairCost, r.afterRepairValue, r.estimatedMarketValue, r.estimatedRent].some(
          (v) => v != null && v !== "",
        ),
      );
    } catch {
      lastQuery.current = "";
      setLookupNote(demo.lookupFailNote);
    } finally {
      setIsLookingUp(false);
    }
  };

  // Dirección escrita en /Borrower (TryItNow). Solo se precarga si el tour arrancó cerrado (?skipTour=1).
  // No se borra de sessionStorage: así StrictMode no la pierde y SubmitDealView la aprovecha si se registra.
  const initialTourStep = useRef(currentStep);
  useEffect(() => {
    if (initialTourStep.current !== -1) return;
    const saved = readGuestAddress().trim();
    if (!saved) return;
    const parsed = parseCityStateZip(saved);
    // sessionStorage solo existe tras hidratar: leerlo en render rompería la hidratación SSR.
    /* eslint-disable react-hooks/set-state-in-effect */
    setD((prev) => {
      if (prev.address.trim()) return prev;
      return {
        ...prev,
        address: saved,
        ...(parsed ? { city: prev.city || parsed.city, state: prev.state || parsed.state, zip: prev.zip || parsed.zip } : {}),
      };
    });
    if (saved.length >= 10) {
      setSubmittedAddress(saved);
      setLookupTrigger((prev) => prev + 1);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // ---- Comps sugeridos RentCast en Paso 3 (fetch directo sin apiFetch; si no hay sesión BORROWER, aviso limpio) ----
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
    const token = readAccessToken();
    const address = compsQueryAddress({ address: compAddress, city: compCity, state: compState, zip: compZip });
    const squareFootage = compsQuerySqft(compSqft);
    const key = `${token ? 1 : 0}|${address.toLowerCase()}|${squareFootage ?? ""}|${compsTry}`;
    if (key === suggestKey.current) return;

    if (!token) {
      suggestKey.current = key;
      // Sin sesión BORROWER no llamamos al endpoint protegido; mostramos el aviso estándar del analyzer.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggested({ status: "unavailable", reason: "not_borrower", comps: [] });
      return;
    }
    if (address.trim().length < 5) {
      suggestKey.current = key;
      setSuggested({ status: "unavailable", reason: "validation", comps: [] });
      return;
    }

    let cancelled = false;
    const previous = dRef.current.comps;
    setSuggested("loading");
    setD((prev) => ({ ...prev, comps: prev.comps.filter((item) => item.source === "manual") }));
    (async () => {
      try {
        const res = await fetch(propertyCompsUrl(address, squareFootage), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = (await res.json().catch(() => ({}))) as { data?: unknown; code?: string };
        if (cancelled) return;
        suggestKey.current = key;
        if (!res.ok) {
          setSuggested({ status: "unavailable", reason: compsErrorReason(res.status, body.code), comps: [] });
          return;
        }
        const incoming = mapRentcastListings(Array.isArray(body.data) ? body.data : []);
        setSuggested({ status: "ok", comps: incoming });
        setD((prev) => ({
          ...prev,
          comps: mergeSuggestedComps(
            [...previous.filter((item) => item.source === "suggested"), ...prev.comps.filter((item) => item.source === "manual")],
            incoming,
          ),
        }));
      } catch {
        if (cancelled) return;
        suggestKey.current = key;
        setSuggested({ status: "unavailable", reason: "request_failed", comps: [] });
      }
    })();
    return () => { cancelled = true; };
  }, [step, compsTry, compAddress, compCity, compState, compZip, compSqft]);

  const resetForm = () => {
    photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    setD(emptyDraft());
    setIsSample(false);
    setPhotos([]);
    setFiles([]);
    setErrors({});
    setTopError("");
    setLookupFilled(false);
    setLookupNote(null);
    setSubmittedAddress("");
    setLookupTrigger(0);
    setSuggested(null);
    setFreeStep(1);
    setFreeView("borrower");
    touched.current.clear();
    rcMarket.current = "";
    lastQuery.current = "";
    suggestKey.current = "";
  };

  useEffect(() => {
    const handleReset = () => resetForm();
    window.addEventListener("reset-deal-form", handleReset);
    return () => window.removeEventListener("reset-deal-form", handleReset);
  }, []);

  const loadSample = () => {
    setD(buildSampleDraft(demo.sampleMarket, demo.sampleBio));
    setIsSample(true);
    setErrors({});
    setTopError("");
    setLookupNote(null);
    setLookupFilled(false);
  };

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

  // ---- Autocompletado cliente de Google Places (solo si hay NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) ----
  const [suggestions, setSuggestions] = useState<{ id: string; text: string }[]>([]);
  const places = useRef<PlacesHandles | null>(null);
  const sugTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
        (r, status) => {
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
        const g = (window as unknown as {
          google?: {
            maps?: {
              importLibrary(name: string): Promise<unknown>;
              places?: {
                AutocompleteService: new () => PlacesHandles["svc"];
                PlacesService: new (el: HTMLElement) => PlacesHandles["det"];
                AutocompleteSessionToken: new () => object;
              };
            };
          };
        }).google?.maps;
        if (!g) return;
        await g.importLibrary("places");
        if (cancelled || !g.places) return;
        places.current = {
          AutocompleteSessionToken: g.places.AutocompleteSessionToken,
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
    pl.det.getDetails({ placeId: id, fields: ["address_components", "formatted_address"], sessionToken: pl.token }, (place) => {
      pl.token = new pl.AutocompleteSessionToken();
      if (!place?.address_components) return;
      const get = (type: string, short = false) => {
        const x = place.address_components?.find((y) => y.types.includes(type));
        return (short ? x?.short_name : x?.long_name) ?? "";
      };
      const street = [get("street_number"), get("route")].filter(Boolean).join(" ");
      const city = get("locality") || get("sublocality") || get("administrative_area_level_2");
      const state = get("administrative_area_level_1", true);
      const zip = get("postal_code");
      PROPERTY_RESET_FIELDS.forEach((f) => touched.current.delete(f));
      ["city", "state", "zip"].forEach((f) => touched.current.delete(f));
      setErrors({});
      setTopError("");
      setLookupFilled(false);
      setD((prev) => ({ ...prev, address: street || prev.address, city, state: state || prev.state, zip }));
      const full = [street, city, state, zip].filter(Boolean).join(", ");
      setSubmittedAddress(full);
      setLookupTrigger((prev) => prev + 1);
      void lookupAddress(full);
    });
  };

  const fullAddress = () => [d.address, d.city, (d.city || d.zip) && d.state, d.zip].filter(Boolean).join(", ");

  const handleViewProperty = () => {
    const q = fullAddress().trim();
    if (q.length < 10) return;
    const isNew = q.toLowerCase().replace(/\s+/g, " ") !== submittedAddress.trim().toLowerCase().replace(/\s+/g, " ");
    if (isNew) {
      PROPERTY_RESET_FIELDS.forEach((f) => touched.current.delete(f));
      rcMarket.current = "";
      lastQuery.current = "";
      setLookupFilled(false);
      setD((prev) => ({ ...prev, beds: "", baths: "", sqft: "", yearBuilt: "", lotSize: "", sale: "", rent: "", propertyType: null }));
    }
    setSubmittedAddress(q);
    setLookupTrigger((prev) => prev + 1);
    if (d.city.trim() && d.zip.trim()) void lookupAddress(q);
  };

  const handleGeocode = (geo: GeocodedAddress) => {
    const cur = dRef.current;
    const hadCityAndZip = Boolean(cur.city.trim() && cur.zip.trim());
    const nextCity = !touched.current.has("city") && geo.city ? geo.city : cur.city;
    const nextState = !touched.current.has("state") && geo.state ? geo.state : cur.state;
    const nextZip = !touched.current.has("zip") && geo.zip ? geo.zip : cur.zip;
    setD((prev) => ({
      ...prev,
      city: nextCity || prev.city,
      state: nextState || prev.state,
      zip: nextZip || prev.zip,
    }));
    if (!hadCityAndZip) {
      const normalized = [geo.street || cur.address, nextCity, nextState, nextZip].filter(Boolean).join(", ");
      if (normalized.length >= 10) void lookupAddress(normalized);
    }
  };

  // ---- Navegación con validación en línea (en demo, fotos en paso 2 son opcionales) ----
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
    setFreeStep(n);
    scrollTop();
  };
  const handleNext = () => {
    if (step >= REVIEW) return;
    const errs = validateStep(step, d, c.errors);
    if (Object.keys(errs).length) {
      setFreeView("borrower");
      setErrors(errs);
      setTopError(c.errors.fixBelow);
      focusFirstError();
      return;
    }
    if (step === 5) setFreeView("borrower");
    goTo(step + 1);
  };
  const handlePrev = () => { if (step > 1) goTo(step - 1); };
  const prevent = (e: FormEvent) => e.preventDefault();

  const done = stepsDone(d, photos.length);
  const isReview = step === REVIEW;
  const stepName = isReview ? c.reviewStepName : c.steps[step - 1];
  const mode = view === "lender" || isReview ? c.modeLender : c.modeBorrower;
  const showDeck = view === "lender" || isReview;
  const guide = c.guide[step - 1];
  const stepProps = { d, set, errors, c };

  const addressInput = ({ id, describedBy, invalid }: { id: string; describedBy: string | undefined; invalid: boolean }) => (
    <div>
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
          disabled={isLookingUp || cooldownTime > 0 || fullAddress().trim().length < 10}
          className="shrink-0 cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-[13px] font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLookingUp ? c.address.looking : c.address.viewBtn}
        </button>
      </div>
      {lookupNote && <p className="mt-2 text-[12px] text-ink-2">{lookupNote}</p>}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 items-start justify-center px-4 py-6 sm:p-9">
        <div data-analyzer className={"w-full min-w-0 " + (showDeck ? "max-w-[1040px]" : "max-w-[880px]")}>
          {/* Aviso de modo demo + botón opcional para cargar trato de ejemplo */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent-soft px-3.5 py-2.5">
            <p className="min-w-0 text-[12.5px] font-medium text-ink">
              {isSample ? demo.sampleBadge : demo.banner}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              {!isSample ? (
                <button
                  type="button"
                  onClick={loadSample}
                  className="cursor-pointer rounded-lg border border-accent bg-surface px-3 py-1.5 text-[12px] font-bold text-accent transition-colors hover:bg-surface-2"
                >
                  {demo.loadSample}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer rounded-lg border border-rule-strong bg-surface px-3 py-1.5 text-[12px] font-bold text-ink transition-colors hover:border-accent"
                >
                  {demo.clearSample}
                </button>
              )}
            </div>
          </div>

          {/* Encabezado idéntico al Deal Analyzer real */}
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
              <div id="demo-preview-toggle">
                <PreviewToggle label={c.view.label} borrower={c.view.borrower} lender={c.view.lender} value={view} onChange={setFreeView} />
              </div>
            )}
          </div>

          <StepTabs steps={c.steps} current={step} label={c.stepsLabel} doneLabel={c.stepDone} done={done} />

          {topError && (
            <div role="alert" className="mb-4 rounded-lg border border-crit/30 bg-crit-soft px-3.5 py-2.5 text-[12.5px] font-semibold text-crit">
              {topError}
            </div>
          )}

          {/* Paso 1 siempre montado para no perder Street View / mapa ni sugerencias */}
          <form id="demo-form-address" noValidate onSubmit={prevent} hidden={step !== 1 || showDeck}>
            <AddressStep
              {...stepProps}
              addressInput={addressInput}
              mapSlot={lookupTrigger > 0 ? <div className="mt-4"><PropertyMap address={submittedAddress} trigger={lookupTrigger} onGeocode={handleGeocode} /></div> : null}
            />
          </form>

          {!showDeck && step === 2 && (
            <form id="demo-form-prop-specs" noValidate onSubmit={prevent}>
              <PropertyStep
                {...stepProps}
                lookupNote={lookupFilled}
                photos={
                  <div>
                    <PhotoPicker photos={photos} onChange={setPhotos} c={c} />
                    <p className="mt-2 text-[12px] text-ink-3">{demo.photoOptional}</p>
                    <div className="mt-5">
                      <div className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.7px] text-ink-2">{sd.review.photosTitle}</div>
                      <FileDropzone files={files} onChange={setFiles} isEs={lang === "es"} />
                    </div>
                  </div>
                }
              />
            </form>
          )}

          {!showDeck && step === 3 && (
            <div id="demo-form-comps">
              <CompsStep {...stepProps} lang={lang} suggested={suggested} onRetry={retryComps} />
            </div>
          )}

          {!showDeck && step === 4 && (
            <form id="demo-form-financials" noValidate onSubmit={prevent}>
              <ProfitStep {...stepProps} x={sd.exitCosts} />
            </form>
          )}

          {!showDeck && step === 5 && (
            <form id="demo-form-profile" noValidate onSubmit={prevent}>
              <ProfileStep {...stepProps} />
            </form>
          )}

          {view === "lender" && !isReview && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/30 bg-accent-soft px-3.5 py-2.5">
                <p className="min-w-0 text-[12.5px] text-ink">{fill(c.view.previewNote, { step: stepName })}</p>
                <button type="button" onClick={() => setFreeView("borrower")} className="shrink-0 cursor-pointer rounded-lg border border-rule-strong bg-surface px-3 py-1.5 text-[12px] font-bold text-ink hover:border-accent">
                  {c.view.editStep}
                </button>
              </div>
              <LenderPreview d={d} photos={photos} c={c} lang={lang} />
            </div>
          )}

          {isReview && (
            <div className="space-y-5">
              <div id="demo-review-post" className="space-y-5">
                <p className="text-[13px] text-ink-2">{c.review.sub}</p>
                <LenderPreview d={d} photos={photos} c={c} lang={lang} />
              </div>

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
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3C4.5 3 1.5 8 1.5 8s3 5 6.5 5 6.5-5 6.5-5-3-5-6.5-5z" stroke="currentColor" strokeWidth="1.3" /><circle cx="8" cy="8" r="2" fill="currentColor" /></svg>
                </div>
                <div className="text-[13px] leading-[1.6] text-ink">
                  <strong className="font-bold">{c.review.visTitle}</strong>
                  <br />
                  <span className="text-[11.5px] text-ink-2">{c.review.visSub}</span>
                </div>
              </div>

              <PlainCard title={demo.reviewCardTitle} sub={demo.reviewCardSub}>
                <div id="demo-accept-btn" className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/signup?role=borrower"
                    className="flex-1 rounded-lg bg-accent px-5 py-3.5 text-center text-[15px] font-extrabold tracking-tight text-white no-underline transition-opacity hover:opacity-90"
                  >
                    {demo.createAccountBtn}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      endDemo();
                    }}
                    className="flex-1 cursor-pointer rounded-lg border border-rule-strong bg-surface-2 px-5 py-3.5 text-[15px] font-extrabold tracking-tight text-ink-2 transition-colors hover:border-accent hover:text-ink"
                  >
                    {demo.resetDemoBtn}
                  </button>
                </div>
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
