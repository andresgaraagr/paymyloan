import type { Metadata } from "next";
import SiteShell from "@/app/components/layout/SiteShell";
import TermsNotice from "@/app/components/landing/TermsNotice";
import { legal } from "@/content/en/legal";

export const metadata: Metadata = {
  title: `${legal.terms.title} — PayMyLoan.ai`,
  description: legal.terms.sections[0].paragraphs[0],
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <SiteShell isMinimal={true}>
      <TermsNotice />
    </SiteShell>
  );
}
