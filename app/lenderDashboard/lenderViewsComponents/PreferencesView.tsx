'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Plus, ChevronDown } from 'lucide-react';
import { api } from '@/app/lib/apiFetch';
import { API_ROUTES } from '@/app/lib/endpoints';
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";

interface EntityOption {
  id: string;
  name: string;
}

interface LendingPreferences {
  maxLtv: number;
  minAmount: number;
  maxAmount: number;
  rateRange: string;
  loanTerms: string;
  borrowerExperience: string;
  states: string[];
}

// Valores iniciales de una empresa que aún no guardó preferencias.
const DEFAULTS: LendingPreferences = {
  maxLtv: 75,
  minAmount: 50000,
  maxAmount: 500000,
  rateRange: '10% - 12%',
  loanTerms: '6 months only',
  borrowerExperience: 'No minimum - first deals welcome',
  states: [],
};

const toNumber = (v: string) => Number(v.replace(/[^0-9]/g, ''));
const fmt = (n: number) => n.toLocaleString('en-US');

export default function PreferencesView() {
  const { t } = useSite();
  const fp = t.forms.preferences;
  const [entities, setEntities] = useState<EntityOption[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [loaded, setLoaded] = useState<LendingPreferences>(DEFAULTS);

  const [maxLtv, setMaxLtv] = useState<number>(DEFAULTS.maxLtv);
  const [minAmount, setMinAmount] = useState<string>(fmt(DEFAULTS.minAmount));
  const [maxAmount, setMaxAmount] = useState<string>(fmt(DEFAULTS.maxAmount));
  const [rateRange, setRateRange] = useState<string>(DEFAULTS.rateRange);
  const [loanTerms, setLoanTerms] = useState<string>(DEFAULTS.loanTerms);
  const [experience, setExperience] = useState<string>(DEFAULTS.borrowerExperience);
  const [selectedStates, setSelectedStates] = useState<string[]>(DEFAULTS.states);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const activeEntity = entities.find((e) => e.id === selectedEntityId);

  const applyPrefs = useCallback((p: LendingPreferences) => {
    setMaxLtv(p.maxLtv);
    setMinAmount(fmt(p.minAmount));
    setMaxAmount(fmt(p.maxAmount));
    setRateRange(p.rateRange);
    setLoanTerms(p.loanTerms);
    setExperience(p.borrowerExperience);
    setSelectedStates(p.states);
  }, []);

  // Entidades reales del lender.
  useEffect(() => {
    (async () => {
      try {
        const me = await api<{ lenderCompanies?: { id: string; companyName: string }[] }>(API_ROUTES.lenders.me);
        const list = (me.lenderCompanies || []).map((c) => ({ id: c.id, name: c.companyName }));
        setEntities(list);
        if (list[0]) setSelectedEntityId(list[0].id);
      } catch (e) {
        setMessage({ ok: false, text: apiErrorText(e, (t) => ({ generic: t.forms.preferences.loadEntitiesError })) });
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Preferencias guardadas de la entidad seleccionada.
  useEffect(() => {
    if (!selectedEntityId) return;
    let cancelled = false;
    (async () => {
      try {
        const saved = await api<LendingPreferences | null>(API_ROUTES.lenders.meCompanyPreferences(selectedEntityId));
        if (cancelled) return;
        // api() devuelve el sobre completo cuando data es null: sin maxLtv = aún no hay preferencias.
        const p = typeof saved?.maxLtv === 'number' ? saved : DEFAULTS;
        setLoaded(p);
        applyPrefs(p);
        setMessage(null);
      } catch (e) {
        if (!cancelled) setMessage({ ok: false, text: apiErrorText(e, (t) => ({ generic: t.forms.preferences.loadError })) });
      }
    })();
    return () => { cancelled = true; };
  }, [selectedEntityId, applyPrefs]);

  const handleStateToggle = (st: string) => {
    setSelectedStates((prev) =>
      prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const payload: LendingPreferences = {
        maxLtv,
        minAmount: toNumber(minAmount),
        maxAmount: toNumber(maxAmount),
        rateRange,
        loanTerms,
        borrowerExperience: experience,
        states: selectedStates,
      };
      const saved = await api<LendingPreferences>(API_ROUTES.lenders.meCompanyPreferences(selectedEntityId), {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setLoaded(saved);
      setMessage({ ok: true, text: fp.saved });
    } catch (e) {
      setMessage({ ok: false, text: apiErrorMessage(t.apiErrors, e, { generic: fp.saveError }) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    applyPrefs(loaded);
    setMessage(null);
  };

  if (!isLoading && entities.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-3">
        <h1 className="text-2xl font-bold text-ink tracking-tight">{t.dashboardLender.mimic.settings.lendingBox.title}</h1>
        <p className="text-sm text-ink-2">
          {message?.text ?? 'You need an entity before setting preferences.'}{' '}
          <Link href="/lenderDashboard/entities" className="text-accent font-medium">Manage Entities</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold text-ink tracking-tight">
          {t.dashboardLender.mimic.settings.lendingBox.title}
        </h1>
        <p className="text-sm text-ink-2 mt-1">
          Set your default deal criteria. Trusted borrowers can get custom terms beyond your defaults.
        </p>
      </div>

      {/* Select Entity */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
        <label className="text-sm font-semibold text-ink min-w-[100px]">
          Select Entity
        </label>

        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Dropdown de Entidades */}
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#aab7c4]">
              <Building2 className="w-4 h-4" />
            </div>
            <select
              value={selectedEntityId}
              onChange={(e) => setSelectedEntityId(e.target.value)}
              className="w-full pl-9 pr-10 py-2.5 text-sm bg-surface border border-rule rounded-lg text-ink font-medium focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent appearance-none shadow-xs transition-all cursor-pointer"
            >
              {entities.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-[#aab7c4]">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>

          {/* Botón Administrar Entidades */}
          <Link
            href="/lenderDashboard/entities"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-ink-2 bg-surface border border-rule hover:border-accent hover:text-accent rounded-lg shadow-xs transition-all no-underline"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Entities</span>
          </Link>
        </div>
      </div>

      {/* Tarjeta de Criterios Predeterminados */}
      <div className="bg-surface rounded-xl border border-rule p-6 sm:p-8 space-y-6 shadow-xs">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Default deal criteria
          </h2>
          <p className="text-xs text-ink-2 mt-0.5">
            Applied to all new borrowers you haven't worked with before under{' '}
            <span className="font-semibold text-ink">{activeEntity?.name}</span>.
          </p>
        </div>

        {/* Max LTV Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-ink-2">Max LTV (loan-to-value)</span>
            <span className="text-accent font-bold text-base">{maxLtv}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={90}
            step={1}
            value={maxLtv}
            onChange={(e) => setMaxLtv(Number(e.target.value))}
            className="w-full accent-accent h-2 bg-accent-soft rounded-lg cursor-pointer"
          />
          <p className="text-xs text-[#aab7c4]">
            Borrowers over this threshold will see a warning and cannot submit without bringing the difference to closing.
          </p>
        </div>

        {/* Min & Max Amounts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-2 mb-1.5">
              Minimum loan amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab7c4] text-sm">$</span>
              <input
                type="text"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="w-full pl-7 pr-3 py-2 text-sm bg-surface border border-rule rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-2 mb-1.5">
              Maximum loan amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aab7c4] text-sm">$</span>
              <input
                type="text"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="w-full pl-7 pr-3 py-2 text-sm bg-surface border border-rule rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Rate Range & Terms */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-2 mb-1.5">
              Preferred interest rate range
            </label>
            <select
              value={rateRange}
              onChange={(e) => setRateRange(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-surface border border-rule rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            >
              <option value="8% - 10%">8% - 10%</option>
              <option value="10% - 12%">10% - 12%</option>
              <option value="12% - 14%">12% - 14%</option>
              <option value="14%+">14%+</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-2 mb-1.5">
              Preferred loan terms
            </label>
            <select
              value={loanTerms}
              onChange={(e) => setLoanTerms(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-surface border border-rule rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            >
              <option value="6 months only">6 months only</option>
              <option value="12 months">12 months</option>
              <option value="18 - 24 months">18 - 24 months</option>
            </select>
          </div>
        </div>

        {/* Experience */}
        <div>
          <label className="block text-xs font-semibold text-ink-2 mb-1.5">
            Minimum borrower experience
          </label>
          <select
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-surface border border-rule rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
          >
            <option value="No minimum - first deals welcome">No minimum - first deals welcome</option>
            <option value="1-3 completed flips">1-3 completed flips</option>
            <option value="4+ completed projects">4+ completed projects</option>
          </select>
          <p className="text-xs text-[#aab7c4] mt-1">
            Deals from borrowers below this threshold won't appear in your feed.
          </p>
        </div>

        {/* States Multi-select */}
        <div>
          <label className="block text-xs font-semibold text-ink-2 mb-2">
            States I lend in
          </label>
          <div className="flex flex-wrap gap-2">
            {['TN', 'MS', 'AR', 'AL', 'GA', 'TX', 'FL', 'MO', 'KY', 'OH', 'IN', 'IL'].map((st) => {
              const active = selectedStates.includes(st);
              return (
                <button
                  type="button"
                  key={st}
                  onClick={() => handleStateToggle(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-accent-soft text-accent border-accent'
                      : 'bg-surface text-ink-2 border-rule hover:border-[#aab7c4]'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex justify-end items-center gap-3 pt-2">
        {message && (
          <span className={`text-sm mr-auto ${message.ok ? 'text-green-600' : 'text-red-600'}`}>{message.text}</span>
        )}
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-2 text-sm font-medium text-ink-2 hover:text-ink transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || isLoading || !selectedEntityId}
          className="px-5 py-2 text-sm font-semibold text-white bg-accent hover:bg-[#5349e0] rounded-lg shadow-sm transition-all disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save preferences'}
        </button>
      </div>
    </div>
  );
}