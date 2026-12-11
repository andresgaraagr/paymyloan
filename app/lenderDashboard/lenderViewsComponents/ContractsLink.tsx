"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useSite } from "@/app/components/layout/SiteShell";

/**
 * Contracts salio del menu lateral (handoff v1.13). Este enlace, dentro de
 * Active loans, mantiene accesible /lenderDashboard/contracts.
 */
export default function ContractsLink() {
  const { t } = useSite();
  const sb = t.dashboardLender.mimic.sidebar;
  return (
    <div className="mb-4 flex justify-start">
      <Link
        href="/lenderDashboard/contracts"
        className="inline-flex items-center gap-1.5 text-[13px] font-[600] text-accent no-underline hover:underline"
      >
        <FileText size={15} aria-hidden />
        {sb.viewContracts} →
      </Link>
    </div>
  );
}
