"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import SiteShell, { useSite } from "@/app/components/layout/SiteShell";
import { ProgressBar, StepsNav } from "@/app/components/ui";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { notify } from "@/app/components/ambos/Toast";
import { apiErrorMessage } from "@/app/lib/apiErrors";

const LABEL = "mb-1.5 block text-[12px] font-semibold text-ink-2";
const INPUT = "w-full rounded-md border border-rule bg-surface-2 px-3 py-2 text-[14px] text-ink outline-none transition-colors focus:border-accent";
const HINT = "mt-1.5 text-[11px] text-ink-3";
const CHECKBOX_LABEL = "text-[13px] font-medium text-ink";

interface LendingPreferences {
  maxLtv: number;
  minAmount: number;
  maxAmount: number;
  rateRange: string;
  loanTerms: string;
  borrowerExperience: string;
  states: string[];
}

const TERMS = ["6 months", "9 months", "12 months"];

function parseMoney(raw: string): number | null {
  const n = Number(raw.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export default function LenderVerifyPage() {
  return (
    <SiteShell isMinimal={true}>
      <LenderVerifyContent />
    </SiteShell>
  );
}

function LenderVerifyContent() {
  const { t } = useSite();
  const lv = t.lenderVerify;
  const router = useRouter();
  const dash = lv.review.empty;

  const [step, setStep] = useState(1);
  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [funds, setFunds] = useState("");
  const [terms, setTerms] = useState<string[]>([]);
  const [maxLtv, setMaxLtv] = useState("");
  const [geo, setGeo] = useState("");
  const [propTypes, setPropTypes] = useState<string[]>([]);
  const [loansFunded, setLoansFunded] = useState("");
  const [fundSource, setFundSource] = useState("");
  const [entityType, setEntityType] = useState("");
  const [savedRate, setSavedRate] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await api<{ lenderCompanies?: { id: string }[] }>(API_ROUTES.lenders.me);
        const id = me.lenderCompanies?.[0]?.id;
        if (!id || cancelled) return;
        setCompanyId(id);
        const saved = await api<LendingPreferences | null>(API_ROUTES.lenders.meCompanyPreferences(id));
        if (cancelled || typeof saved?.maxLtv !== "number") return;
        if (saved.minAmount) setMinAmount(String(saved.minAmount));
        if (saved.maxAmount) setMaxAmount(String(saved.maxAmount));
        if (saved.maxLtv) setMaxLtv(`${saved.maxLtv}% LTV`);
        if (saved.loanTerms) setTerms(saved.loanTerms.split(", ").filter(Boolean));
        if (saved.borrowerExperience) setLoansFunded(saved.borrowerExperience);
        if (saved.states?.length) setGeo(saved.states.join(", "));
        if (saved.rateRange) setSavedRate(saved.rateRange);
      } catch (e) {
        if (!cancelled) notify("error", apiErrorMessage(t.apiErrors, e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t.apiErrors]);

  const toggle = (list: string[], value: string, set: (next: string[]) => void) => {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleNext = async () => {
    if (step < totalSteps) {
      setStep(step + 1);
      return;
    }
    if (!companyId) {
      notify("error", lv.review.needEntity);
      return;
    }
    const min = parseMoney(minAmount);
    const max = parseMoney(maxAmount);
    const ltv = Number(maxLtv.replace(/[^0-9.]/g, ""));
    if (min == null || max == null || !Number.isFinite(ltv) || ltv <= 0) {
      notify("error", lv.review.required);
      return;
    }
    const states = geo.split(",").map((s) => s.trim()).filter(Boolean);
    setSaving(true);
    try {
      await api(API_ROUTES.lenders.meCompanyPreferences(companyId), {
        method: "PUT",
        body: JSON.stringify({
          maxLtv: ltv,
          minAmount: min,
          maxAmount: max,
          rateRange: savedRate,
          loanTerms: terms.join(", "),
          borrowerExperience: loansFunded,
          states,
        } satisfies LendingPreferences),
      });
      notify("success", lv.review.saved);
      router.push("/lenderDashboard");
    } catch (e) {
      notify("error", apiErrorMessage(t.apiErrors, e));
    } finally {
      setSaving(false);
    }
  };

  const show = (value: string) => value.trim() || dash;

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <nav className="flex h-[52px] shrink-0 items-center justify-between border-b border-rule bg-surface px-8">
        <Link href="/" className="font-serif text-[16px] font-extrabold tracking-tight text-accent no-underline">
          PayMy<span className="text-ink">Loan</span>.ai
        </Link>
        <button
          onClick={() => router.push("/marketplace")}
          className="text-xs font-medium text-ink-3 transition-colors hover:text-accent hover:underline"
        >
          {lv.topSkip}
        </button>
      </nav>

      <ProgressBar progress={progress} />

      <main className="flex flex-1 items-start justify-center p-6 sm:p-12">
        <div className="w-full max-w-[560px] overflow-hidden rounded-xl border border-rule bg-surface shadow-sm">
          <div className="p-7 pb-0 sm:p-8 sm:pb-0">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold text-accent">
              <span className="flex h-2 w-2 rounded-full bg-accent" />
              {lv.badge}
            </div>
            <h1 className="mb-1.5 text-[20px] font-black tracking-tight text-ink">
              {lv.stepTitles[step - 1]}
            </h1>
            <p className="mb-6 text-[13px] leading-relaxed text-ink-3">
              {lv.stepSubs[step - 1]}
            </p>
            <StepsNav steps={lv.steps} currentStep={step} />
          </div>

          <div className="p-7 sm:p-8">
            {loading && <p className="text-[13px] text-ink-3">{t.messages.loading}</p>}

            {!loading && step === 1 && (
              <div className="flex animate-in fade-in flex-col gap-5 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL}>{lv.form.minLoan}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-3">$</span>
                      <input type="text" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="50,000" className={`${INPUT} pl-7`} />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL}>{lv.form.maxLoan}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-3">$</span>
                      <input type="text" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="500,000" className={`${INPUT} pl-7`} />
                    </div>
                  </div>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.fundsAvailable}</label>
                  <select value={funds} onChange={(e) => setFunds(e.target.value)} className={`${INPUT} cursor-pointer appearance-none`}>
                    <option value="">{lv.form.selectRange}</option>
                    {lv.form.fundsOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.prefTerms}</label>
                  <div className="mt-1 flex flex-col gap-2.5">
                    {TERMS.map((term) => (
                      <label key={term} className="flex cursor-pointer items-center gap-2.5 rounded-md border border-rule px-3 py-2.5 transition-colors hover:border-accent">
                        <input type="checkbox" checked={terms.includes(term)} onChange={() => toggle(terms, term, setTerms)} className="h-3.5 w-3.5 accent-accent" />
                        <span className={CHECKBOX_LABEL}>{term}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && step === 2 && (
              <div className="flex animate-in fade-in flex-col gap-5 duration-300">
                <div>
                  <label className={LABEL}>{lv.form.maxLtv}</label>
                  <select value={maxLtv} onChange={(e) => setMaxLtv(e.target.value)} className={`${INPUT} cursor-pointer appearance-none`}>
                    <option value="">{lv.form.selectLtv}</option>
                    {["60% LTV", "65% LTV", "70% LTV", "75% LTV", "80% LTV"].map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <div className={HINT}>{lv.form.ltvHint}</div>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.geoPref}</label>
                  <input type="text" value={geo} onChange={(e) => setGeo(e.target.value)} placeholder={lv.form.geoPrefPh} className={INPUT} />
                  <div className={HINT}>{lv.form.geoHint}</div>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.propTypes}</label>
                  <div className="mt-1 flex flex-col gap-2.5">
                    {lv.form.propOptions.map((prop) => (
                      <label key={prop} className="flex cursor-pointer items-center gap-2.5 rounded-md border border-rule px-3 py-2.5 transition-colors hover:border-accent">
                        <input type="checkbox" checked={propTypes.includes(prop)} onChange={() => toggle(propTypes, prop, setPropTypes)} className="h-3.5 w-3.5 accent-accent" />
                        <span className={CHECKBOX_LABEL}>{prop}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && step === 3 && (
              <div className="flex animate-in fade-in flex-col gap-5 duration-300">
                <div>
                  <label className={LABEL}>{lv.form.loansFunded}</label>
                  <select value={loansFunded} onChange={(e) => setLoansFunded(e.target.value)} className={`${INPUT} cursor-pointer appearance-none`}>
                    <option value="">{lv.form.selectExp}</option>
                    {lv.form.loansOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.fundSource}</label>
                  <select value={fundSource} onChange={(e) => setFundSource(e.target.value)} className={`${INPUT} cursor-pointer appearance-none`}>
                    <option value="">{lv.form.selectSource}</option>
                    {lv.form.sourceOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>{lv.form.entityType}</label>
                  <select value={entityType} onChange={(e) => setEntityType(e.target.value)} className={`${INPUT} cursor-pointer appearance-none`}>
                    <option value="">{lv.form.selectEntity}</option>
                    {lv.form.entityOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <div className={HINT}>{lv.form.entityHint}</div>
                </div>
              </div>
            )}

            {!loading && step === 4 && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-4 text-[13px] leading-relaxed text-ink-2">{lv.review.alert}</div>
                <div className="mb-3 rounded-lg border border-rule bg-surface-2 p-4">
                  <div className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-ink-3">{lv.steps[0]}</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <ReviewItem label={lv.form.minLoan} value={show(minAmount)} />
                    <ReviewItem label={lv.form.maxLoan} value={show(maxAmount)} />
                    <ReviewItem label={lv.form.fundsAvailable} value={show(funds)} />
                    <ReviewItem label={lv.form.prefTerms} value={terms.length ? terms.join(", ") : dash} />
                  </div>
                </div>
                <div className="mb-3 rounded-lg border border-rule bg-surface-2 p-4">
                  <div className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-ink-3">{lv.steps[1]}</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <ReviewItem label={lv.form.maxLtv} value={show(maxLtv)} />
                    <ReviewItem label={lv.form.geoPref} value={show(geo)} />
                    <ReviewItem label={lv.form.propTypes} value={propTypes.length ? propTypes.join(", ") : dash} />
                  </div>
                </div>
                <div className="mb-4 rounded-lg border border-rule bg-surface-2 p-4">
                  <div className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-ink-3">{lv.steps[2]}</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <ReviewItem label={lv.form.loansFunded} value={show(loansFunded)} />
                    <ReviewItem label={lv.form.fundSource} value={show(fundSource)} />
                    <ReviewItem label={lv.form.entityType} value={show(entityType)} />
                  </div>
                </div>
                {lv.review.notStored && <p className="mb-4 text-[12px] text-ink-3">{lv.review.notStored}</p>}
                <div className="mt-5 flex items-center gap-3 rounded-lg border border-accent/30 bg-accent-soft p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-accent">{lv.review.badgeTitle}</div>
                    <div className="mt-0.5 text-[11px] leading-relaxed text-ink-2">{lv.review.badgeDesc}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-rule bg-bg p-5 sm:px-8">
            <button
              onClick={() => step > 1 && setStep(step - 1)}
              className={`rounded-md border border-rule-strong bg-surface px-4 py-2 text-xs font-semibold text-ink-2 transition-colors hover:border-ink-3 hover:text-ink ${step === 1 ? "invisible" : ""}`}
            >
              {lv.actions.back}
            </button>
            <span className="text-[12px] font-medium text-ink-3">{step} / {totalSteps}</span>
            <button
              onClick={() => void handleNext()}
              disabled={saving || loading}
              className="rounded-md bg-accent px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {step === totalSteps ? (saving ? t.messages.loading : lv.actions.submit) : lv.actions.continue}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] text-ink-3">{label}</div>
      <div className="text-[13px] font-semibold text-ink">{value}</div>
    </div>
  );
}
