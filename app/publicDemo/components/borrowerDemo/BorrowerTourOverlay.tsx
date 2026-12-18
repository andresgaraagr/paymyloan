"use client";

import { useEffect, useState } from "react";
import { useBorrowerTour } from "@/app/publicDemo/context/borrowerDemo/BorrowerTourProvider";
import { useSite } from "@/app/components/layout/SiteShell";
import { fill } from "@/app/borrowerDashboard/borrowerViewsComponents/submitDeal/fields";

const TOUR_TARGET_IDS = [
  "demo-header-toggles",
  "demo-post-deal",
  "demo-form-address",
  "demo-form-prop-specs",
  "demo-form-comps",
  "demo-form-financials",
  "demo-review-post",
  "demo-accept-btn",
] as const;

export default function BorrowerTourOverlay() {
  const { currentStep, nextStep, prevStep, endDemo } = useBorrowerTour();
  const [bounds, setBounds] = useState<DOMRect | null>(null);
  const { t } = useSite();
  const demo = t.dealAnalyzer.demo;

  const targetId = currentStep >= 0 && currentStep < TOUR_TARGET_IDS.length ? TOUR_TARGET_IDS[currentStep] : null;
  const stepCopy = targetId ? demo.tour[currentStep] : null;

  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;

    const measure = (scroll: boolean) => {
      const el = document.getElementById(targetId);
      if (!el || cancelled) return false;
      if (scroll) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "instant", block: "center" });
      }
      setBounds(el.getBoundingClientRect());
      return true;
    };

    const t1 = window.setTimeout(() => {
      if (!measure(true)) {
        window.setTimeout(() => measure(true), 120);
      }
    }, 60);

    const onMove = () => { measure(false); };
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      cancelled = true;
      window.clearTimeout(t1);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [targetId]);

  if (!targetId || !stepCopy || !bounds) return null;

  const highlightTop = Math.max(8, bounds.top - 8);
  const highlightHeight = Math.min(bounds.height + 16, Math.max(120, window.innerHeight - highlightTop - 24));

  let topPos = highlightTop + highlightHeight + 16;
  let leftPos = Math.max(20, bounds.left + bounds.width / 2 - 160);

  if (topPos + 230 > window.innerHeight) {
    topPos = Math.max(20, highlightTop - 230);
  }
  if (leftPos + 340 > window.innerWidth) {
    leftPos = Math.max(20, window.innerWidth - 340);
  }

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none transition-all duration-300">
      <div
        className="absolute rounded-xl shadow-[0_0_0_9999px_rgba(10,37,64,0.7)] transition-all duration-300"
        style={{
          top: highlightTop,
          left: Math.max(8, bounds.left - 8),
          width: Math.min(bounds.width + 16, window.innerWidth - 16),
          height: highlightHeight,
        }}
      />

      <div
        className="absolute z-[101] w-[320px] rounded-xl border border-rule bg-surface p-6 shadow-xl pointer-events-auto transition-all duration-300"
        style={{ top: topPos, left: leftPos }}
      >
        <div className="mb-2 text-xs font-bold uppercase tracking-widest text-accent">
          {fill(demo.tourUi.stepOf, { current: currentStep + 1, total: TOUR_TARGET_IDS.length })}
        </div>
        <h3 className="mb-2 text-lg font-bold text-ink">{stepCopy.title}</h3>
        <p className="mb-6 text-sm leading-relaxed text-ink-2">{stepCopy.desc}</p>

        <div className="flex items-center justify-between border-t border-rule pt-4">
          <button type="button" onClick={endDemo} className="cursor-pointer text-xs font-semibold text-ink-3 transition-colors hover:text-ink">
            {demo.tourUi.exit}
          </button>
          <div className="flex gap-2">
            {currentStep > 0 && (
              <button type="button" onClick={prevStep} className="cursor-pointer rounded-md border border-rule px-3 py-1.5 text-xs font-bold text-ink-2 transition-colors hover:bg-surface-2">
                {demo.tourUi.back}
              </button>
            )}
            <button
              type="button"
              onClick={currentStep === TOUR_TARGET_IDS.length - 1 ? endDemo : nextStep}
              className="cursor-pointer rounded-md bg-accent px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
            >
              {currentStep === TOUR_TARGET_IDS.length - 1 ? demo.tourUi.finish : demo.tourUi.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
