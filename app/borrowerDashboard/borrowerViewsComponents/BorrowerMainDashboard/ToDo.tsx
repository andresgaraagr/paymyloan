"use client";
import Image from 'next/image';
import Link from 'next/link';
import { Check } from 'lucide-react';
import type { Checklist } from "@/app/lib/borrowerChecklist";
import type { Copy } from "@/content/copy";

type Row = { key: string; label: string; done: boolean; href?: string; soon?: boolean };

const BOX = "flex h-5 w-5 shrink-0 items-center justify-center rounded border";
const ROW = "flex min-h-[44px] items-center gap-3 rounded-md";

function ItemRow({ row, dict }: { row: Row; dict: Copy }) {
  const c = dict.dashboardBorrower.checklist;
  const status = row.done ? c.statusDone : c.statusPending;

  if (row.soon) {
    return (
      <li>
        <div aria-disabled="true" className={`${ROW} cursor-not-allowed opacity-60`}>
          <span aria-hidden className={`${BOX} border-rule bg-surface-2`} />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 break-words text-sm text-ink-2">{row.label}</span>
            <span className="max-w-full break-words rounded-full border border-rule-strong bg-surface px-2 py-0.5 text-[11px] font-bold text-ink-2">{c.comingSoon}</span>
          </div>
        </div>
      </li>
    );
  }

  const body = (
    <>
      <span aria-hidden className={`${BOX} ${row.done ? "border-success bg-success text-white" : "border-rule-strong bg-surface"}`}>
        {row.done && <Check size={14} strokeWidth={3} />}
      </span>
      <span className={`min-w-0 flex-1 break-words text-sm ${row.done ? "text-ink-3 line-through" : "text-ink"}`}>{row.label}</span>
      <span className="sr-only">{status}</span>
    </>
  );

  return (
    <li>
      {!row.done && row.href ? (
        <Link href={row.href} className={`${ROW} -mx-2 px-2 no-underline hover:bg-amber/10`}>{body}</Link>
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </li>
  );
}

export function ToDo({ dict, checklist }: { dict: Copy, checklist: Checklist }) {
  const c = dict.dashboardBorrower.checklist;

  const rows: Row[] = [
    { key: "deal", label: c.items.deal, done: checklist.deal, href: "/borrowerDashboard/submit-deal" },
    { key: "entity", label: c.items.entity, done: checklist.entity, href: "/borrowerDashboard/entities" },
    { key: "bank", label: c.items.bank, done: false, soon: true },
    { key: "credit", label: c.items.credit, done: false, soon: true },
  ];

  // Contactos estaticos (aun no hay endpoint): se muestran igual que antes.
  const contacts = [
    { key: "title", label: c.contacts.title, done: true },
    { key: "insurance", label: c.contacts.insurance, done: false },
    { key: "bookkeeper", label: c.contacts.bookkeeper, done: false },
  ];

  return (
    <section className="@container bg-amber-soft border border-amber rounded-xl p-4 sm:p-6 overflow-hidden">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="font-bold text-xl text-ink">{c.title}</h2>
        <span className="text-sm font-bold text-ink-2">
          {c.progress.replace("{done}", String(checklist.done)).replace("{total}", String(checklist.total))}
        </span>
      </div>

      <ul className="mb-4 grid grid-cols-1 gap-x-6 gap-y-1 @lg:grid-cols-2">
        {rows.map((row) => <ItemRow key={row.key} row={row} dict={dict} />)}
      </ul>

      <div className="border-t border-amber-soft pt-4">
        <h3 className="font-bold text-ink mb-3">{c.contactsTitle}</h3>
        <div className="flex flex-col gap-4 @md:flex-row @md:items-end @md:justify-between">
          <ul className="flex min-w-0 flex-1 flex-col gap-1 @md:max-w-md">
            {contacts.map((ct) => (
              <li key={ct.key} className="flex min-h-[44px] flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden className={`${BOX} ${ct.done ? "border-success bg-success text-white" : "border-rule-strong bg-surface"}`}>
                    {ct.done && <Check size={14} strokeWidth={3} />}
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-ink">{ct.label}</p>
                    {ct.key === "title" && <p className="text-xs text-ink-2">{c.contactsHint}</p>}
                  </div>
                  <span className="sr-only">{ct.done ? c.statusDone : c.statusPending}</span>
                </div>
                {!ct.done && (
                  <Link href="/borrowerDashboard/contacts" className="inline-flex min-h-[44px] items-center rounded-md border border-rule bg-surface px-3 text-xs font-bold text-ink no-underline sm:min-h-[36px]">
                    {c.addContact}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="relative h-20 w-20 shrink-0 self-end sm:h-24 sm:w-24">
            <Image src="/mascot/buscando.png" alt={c.mascotAlt} fill sizes="96px" className="object-contain" />
          </div>
        </div>
      </div>
    </section>
  );
}
