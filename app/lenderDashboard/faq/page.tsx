"use client";

import { useSite } from "@/app/components/layout/SiteShell";
import LenderFaqGroups from "@/app/components/lender/LenderFaqGroups";

// FAQ del portal lender (v1.13). Reutiliza las preguntas aprobadas del FAQ publico de lenders
// (t.lenderFaq.faqGroups); no hay texto nuevo aqui.
export default function LenderDashboardFaqPage() {
  const { t } = useSite();
  const lf = t.lenderFaq;
  return (
    <div className="max-w-[780px]">
      <h1 className="text-[22px] font-extrabold text-ink">{t.dashboardLender.mimic.sidebar.faq}</h1>
      <p className="mb-6 mt-1 text-[13px] text-ink-2">{lf.hero.sub}</p>
      <LenderFaqGroups groups={lf.faqGroups} />
    </div>
  );
}
