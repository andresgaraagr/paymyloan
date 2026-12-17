"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";

type Stage = { href: string; label: string };

/**
 * Barra de etapas de "Deals" (handoff v1.13, ld-stages):
 * New Deal Inbox · Offers Sent · Active & Funded Loans.
 * Se usa en browse-deals, offers-sent y active-loans. La etapa actual se marca
 * con aria-current y el estilo resaltado.
 */
export default function DealsStageBar() {
  const pathname = usePathname();
  const { t } = useSite();
  const sb = t.dashboardLender.mimic.sidebar;

  const stages: Stage[] = [
    { href: "/lenderDashboard/browse-deals", label: sb.stageInbox },
    { href: "/lenderDashboard/offers-sent", label: sb.stageOffers },
    { href: "/lenderDashboard/active-loans", label: sb.stageActive },
    { href: "/lenderDashboard/contracts", label: sb.viewContracts },
  ];

  return (
    <nav aria-label={sb.dealsStagesAria} className="mb-5 max-w-full overflow-x-auto">
      <ul className="m-0 flex w-max list-none items-center gap-1 rounded-[10px] border border-rule bg-surface p-1">
        {stages.map((stage) => {
          const active = pathname === stage.href || pathname.startsWith(stage.href + "/");
          return (
            <li key={stage.href}>
              <Link
                href={stage.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-[7px] px-3 py-2 text-[12px] font-[700] no-underline transition-colors sm:px-4 sm:text-[13px] ${
                  active
                    ? "bg-accent text-accent-ink shadow-sm"
                    : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {stage.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
