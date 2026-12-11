"use client";

type Row = { have: string; get: string };

/** Bloque pml-vs del handoff v1.2: dos columnas en escritorio, apilado en móvil. */
export default function WhatYouHave({
  title,
  have,
  get,
  rows,
}: {
  title: string;
  have: string;
  get: string;
  rows: Row[];
}) {
  return (
    <section className="w-full" aria-labelledby="pml-vs-title">
      <h2 id="pml-vs-title" className="mb-3 text-[18px] font-extrabold tracking-[-0.3px] text-ink">
        {title}
      </h2>
      <div className="hidden sm:grid sm:grid-cols-2 sm:gap-x-3">
        <div className="rounded-t-xl bg-brand-dark px-3 py-2 text-[13px] font-bold text-white">{have}</div>
        <div className="rounded-t-xl bg-brand-dark px-3 py-2 text-[13px] font-bold text-white">{get}</div>
        {rows.map((row, i) => (
          <div key={row.have} className="contents">
            <div className={`border-t border-rule-strong bg-accent-soft px-3 py-2 text-[13px] leading-snug text-ink-2 ${i === rows.length - 1 ? "rounded-b-xl pb-3" : ""}`}>
              {row.have}
            </div>
            <div className={`border-t border-rule-strong bg-accent-soft px-3 py-2 text-[13px] font-semibold leading-snug text-ink ${i === rows.length - 1 ? "rounded-b-xl pb-3" : ""}`}>
              {row.get}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 sm:hidden">
        <div className="overflow-hidden rounded-xl">
          <div className="bg-brand-dark px-3 py-2 text-[13px] font-bold text-white">{have}</div>
          {rows.map((row) => (
            <div key={row.have} className="border-t border-rule-strong bg-accent-soft px-3 py-2 text-[13px] text-ink-2">
              {row.have}
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-xl">
          <div className="bg-brand-dark px-3 py-2 text-[13px] font-bold text-white">{get}</div>
          {rows.map((row) => (
            <div key={row.get} className="border-t border-rule-strong bg-accent-soft px-3 py-2 text-[13px] font-semibold text-ink">
              {row.get}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
