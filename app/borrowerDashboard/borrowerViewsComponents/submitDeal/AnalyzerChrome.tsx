"use client";

// Piezas visuales del analyzer (handoff UI-02 v1.4): barra de pasos, tarjetas
// y tarjeta de acción con Lendy. El cambio de panel (prestatario/prestamista)
// lo da DashboardSwitcher en el header del dashboard, no se duplica aquí. Solo presentación: la lógica
// (pasos, validación, envío) sigue en SubmitDealView.
import Image from "next/image";
import type { ReactNode } from "react";

/* Barra de pasos tipo pestañas. No es navegable (igual que antes): solo
   indica el paso actual y los completados (👊). Con `done`, el 👊 sale en cada
   paso que ya tiene sus datos (también el activo, como en el handoff de 5 pasos);
   sin `done`, en los pasos anteriores al actual (comportamiento original). */
export function StepTabs({ steps, current, label, doneLabel, done: doneList }: { steps: string[]; current: number; label: string; doneLabel: string; done?: boolean[] }) {
  return (
    <nav aria-label={label} className="mb-5 overflow-hidden rounded-xl border border-rule-strong bg-surface">
      <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((name, idx) => {
          const n = idx + 1;
          const active = n === current;
          const done = doneList ? Boolean(doneList[idx]) : n < current;
          return (
            <li
              key={name}
              aria-current={active ? "step" : undefined}
              className={`flex min-h-[48px] min-w-0 items-center justify-center border-b-[3px] px-1 py-2.5 text-center text-[11px] font-bold leading-tight hyphens-auto break-words sm:min-h-[54px] sm:px-2 sm:text-[13.5px] ${
                active ? "border-accent bg-accent-soft text-ink" : done ? "border-transparent text-ink" : "border-transparent text-ink-2"
              }`}
            >
              <span>
                {name}
                {done && (
                  <>
                    <span aria-hidden="true"> 👊</span>
                    <span className="sr-only"> ({doneLabel})</span>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* Tarjeta con banda azul marino (Strategy / Scout's comps del handoff). */
export function BandCard({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border-2 border-brand-dark bg-surface theme-dark:border-rule-strong">
      <div className="flex items-center justify-between gap-3 bg-brand-dark px-5 py-3.5 sm:px-6">
        <h2 className="text-[17px] font-bold tracking-tight text-white sm:text-[18px]">{title}</h2>
        {aside}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

/* Tarjeta blanca con título y línea divisoria (Property Details del handoff). */
export function PlainCard({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-rule-strong bg-surface p-5 sm:p-6">
      <h2 className="border-b border-rule pb-3 text-[19px] font-bold tracking-tight text-ink sm:text-[20px]">{title}</h2>
      {sub && <p className="mb-4 mt-3 text-[13px] text-ink-2">{sub}</p>}
      {!sub && <div className="mb-4" />}
      {children}
    </section>
  );
}

/* Variaciones leves de Lendy por paso (pedido de Gara): misma pose y mismo
   lugar, solo cambian un poco escala, desplazamiento e inclinación. En el
   último paso (revisión) va sentada con Scout. No se refleja: la pose
   apuntando mira a la izquierda, hacia el botón. */
const POSES = [
  { src: "/lendy/lendy-pointing.webp", w: 347, h: 363, cls: "" },
  { src: "/lendy/lendy-pointing.webp", w: 347, h: 363, cls: "translate-y-1 -rotate-2 scale-[.96]" },
  { src: "/lendy/lendy-pointing.webp", w: 347, h: 363, cls: "-translate-x-1 rotate-[2deg] scale-[1.03]" },
  { src: "/lendy/lendy-scout.webp", w: 324, h: 430, cls: "" },
  // Variaciones extra para el analyzer de 5 pasos (índices 4 y 5; los 4 primeros no cambian).
  { src: "/lendy/lendy-pointing.webp", w: 347, h: 363, cls: "translate-y-0.5 rotate-1 scale-[.98]" },
  { src: "/lendy/lendy-pointing.webp", w: 347, h: 363, cls: "-translate-y-0.5 -rotate-1 scale-[1.01]" },
] as const;

type ActionCardProps = {
  step: number;
  title: string;
  line: string;
  backLabel: string;
  nextLabel: string;
  onBack: () => void;
  onNext: () => void;
  showBack: boolean;
  showNext: boolean;
  lendyAlt: string;
  /** Índice de POSES; si no se pasa, se usa el del paso (comportamiento original: 1–3 apuntando, 4 con Scout). */
  pose?: number;
};

/* Tarjeta de acción inferior: misma estructura en todos los pasos. Los
   botones conservan sus handlers; los que no aplican quedan invisibles
   (como antes) para que el diseño no salte. */
export function ActionCard({ step, title, line, backLabel, nextLabel, onBack, onNext, showBack, showNext, lendyAlt, pose: poseIndex }: ActionCardProps) {
  const pose = POSES[poseIndex ?? Math.min(step, 4) - 1] ?? POSES[0];
  return (
    <div className="relative mt-5 overflow-hidden rounded-xl border border-rule-strong bg-surface px-4 pb-4 pt-4 sm:min-h-[168px] sm:px-6 sm:py-5">
      <div className="flex flex-col gap-3 pr-[84px] sm:flex-row sm:items-center sm:gap-6 sm:pr-[150px] lg:pr-[168px]">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className={`mb-3 rounded-lg border border-rule bg-surface-2 px-4 py-2 text-[13px] font-bold text-ink transition-colors hover:border-ink-3 ${showBack ? "" : "invisible"}`}
          >
            {backLabel}
          </button>
          <p className="text-[16px] font-bold leading-snug text-ink sm:text-[18px]">{title}</p>
          <p className="mt-1 text-[13px] leading-[1.5] text-ink-2">{line}</p>
        </div>
        <button
          type="button"
          onClick={onNext}
          aria-hidden={showNext ? undefined : true}
          tabIndex={showNext ? undefined : -1}
          className={`self-start rounded-lg bg-accent px-5 py-3 text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#4f46e5] sm:self-center ${showNext ? "" : "invisible"}`}
        >
          {nextLabel}
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-0 right-1 h-[84px] sm:right-3 sm:h-[150px] lg:h-[164px]">
        <Image
          src={pose.src}
          alt={lendyAlt}
          width={pose.w}
          height={pose.h}
          className={`h-full w-auto origin-bottom motion-safe:transition-transform motion-safe:duration-300 ${pose.cls}`}
        />
      </div>
    </div>
  );
}

/* Interruptor local Vista prestatario / Vista prestamista del handoff (screens 01–05).
   Solo cambia lo que se muestra en esta página (editor ↔ vista previa del deck);
   no es control de acceso ni reemplaza a DashboardSwitcher. */
export function PreviewToggle({ label, borrower, lender, value, onChange }: { label: string; borrower: string; lender: string; value: "borrower" | "lender"; onChange: (v: "borrower" | "lender") => void }) {
  const btn = (v: "borrower" | "lender", text: string) => (
    <button
      type="button"
      aria-pressed={value === v}
      onClick={() => onChange(v)}
      className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors sm:px-4 ${value === v ? "bg-accent text-white" : "text-ink hover:bg-accent-soft"}`}
    >
      {text}
    </button>
  );
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-accent bg-surface p-1">
      {btn("borrower", borrower)}
      {btn("lender", lender)}
    </div>
  );
}
