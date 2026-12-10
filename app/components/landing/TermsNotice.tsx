"use client";

import Link from "next/link";
import { useSite } from "@/app/components/layout/SiteShell";
import LandingHeader from "@/app/components/landing/LandingHeader";

export default function TermsNotice() {
  const { t } = useSite();
  const doc = t.terms;

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <LandingHeader />
      <main className="mx-auto w-full max-w-[760px] px-6 py-12 md:py-20">
        <div className="mb-10 border-b-2 border-rule pb-6">
          <Link href="/" className="mb-4 inline-block text-[13px] font-semibold text-ink-3 hover:text-accent">
            &larr; {doc.back}
          </Link>
          <div className="mb-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-accent">{doc.eyebrow}</div>
          <h1 className="mb-1.5 text-[28px] font-extrabold tracking-[-0.5px] text-ink">{doc.title}</h1>
          <div className="text-[13px] text-ink-3">{doc.meta}</div>
        </div>

        <div className="mb-9 rounded-[10px] border border-rule bg-surface-2 p-5 shadow-sm md:p-6">
          <div className="mb-3 text-[12px] font-bold uppercase tracking-[0.5px] text-ink-3">{doc.tocTitle}</div>
          <ul className="grid list-none grid-cols-1 gap-1 md:grid-cols-2">
            {doc.sections.map((sec) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`} className="text-[13px] font-medium text-accent hover:underline">
                  {sec.heading}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {doc.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="mb-9 scroll-mt-24">
            <h2 className="mb-3 border-t border-rule pt-2 text-[16px] font-extrabold text-ink">{sec.heading}</h2>
            {"paragraphs" in sec && sec.paragraphs?.map((p) => (
              <p key={p} className="mb-2.5 text-[13px] leading-[1.9] text-ink-2">{p}</p>
            ))}
            {"list" in sec && sec.list && (
              <ul className="mb-2.5 list-disc space-y-1 pl-5">
                {sec.list.map((item) => (
                  <li key={item} className="text-[13px] leading-[1.9] text-ink-2">{item}</li>
                ))}
              </ul>
            )}
            {"paragraphsAfter" in sec && sec.paragraphsAfter?.map((p) => (
              <p key={p} className="mb-2.5 text-[13px] leading-[1.9] text-ink-2">{p}</p>
            ))}
            {"highlight" in sec && sec.highlight && (
              <div className="my-3 rounded-r-md border-l-[3px] border-accent bg-accent-soft px-4 py-3 text-[13px] leading-[1.8] text-ink">
                {sec.highlight}
              </div>
            )}
            {"warning" in sec && sec.warning && (
              <div className="my-3 rounded-r-md border-l-[3px] border-amber bg-amber-soft px-4 py-3 text-[13px] leading-[1.8] text-ink">
                {sec.warning}
              </div>
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
