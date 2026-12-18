"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

// Lista de preguntas del FAQ de lenders (content/*/landing.ts -> lenderFaq.faqGroups).
// La usan la pagina publica /lender-faq y el portal /lenderDashboard/faq, asi el texto vive en un solo lugar.
type FaqGroup = { title: string; items: readonly { q: string; a: string; highlight?: string }[] };

function FaqItem({ q, a, highlight, isOpen, onClick }: { q: string; a: string; highlight?: string; isOpen: boolean; onClick: () => void }) {
  return (
    <div className="mb-2.5 overflow-hidden rounded-[10px] border border-rule bg-surface transition-colors">
      <div
        onClick={onClick}
        className={`flex cursor-pointer items-center justify-between p-4 px-5 text-[14px] font-bold text-ink transition-colors hover:bg-surface-2 select-none ${isOpen ? "bg-surface-2" : ""}`}
      >
        <span>{q}</span>
        <ChevronDown className={`ml-3 h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </div>
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? "max-h-[800px]" : "max-h-0"}`}>
        <div className="px-5 pb-4 pt-0">
          <div className="border-t border-rule pt-3.5 text-[13px] leading-[1.75] text-ink-2">
            <div dangerouslySetInnerHTML={{ __html: a }} />
            {highlight && (
              <div className="mt-2.5 rounded-lg bg-accent-soft p-3 text-[12px] font-semibold text-accent">
                {highlight}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LenderFaqGroups({ groups }: { groups: readonly FaqGroup[] }) {
  // Guardamos un ID de la pregunta abierta (ej. "groupIndex-itemIndex")
  const [openId, setOpenId] = useState<string | null>(null);
  const toggleFaq = (id: string) => setOpenId(openId === id ? null : id);

  return (
    <div className="flex flex-col gap-10">
      {groups.map((group, gIdx) => (
        <div key={gIdx}>
          <div className="mb-4 border-b-2 border-accent-soft pb-2 text-[13px] font-extrabold uppercase tracking-[0.5px] text-accent">
            {group.title}
          </div>
          <div className="flex flex-col">
            {group.items.map((item, iIdx) => {
              const id = gIdx + "-" + iIdx;
              return (
                <FaqItem
                  key={id}
                  q={item.q}
                  a={item.a}
                  highlight={item.highlight}
                  isOpen={openId === id}
                  onClick={() => toggleFaq(id)}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
