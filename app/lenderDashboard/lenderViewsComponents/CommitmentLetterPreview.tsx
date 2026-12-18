"use client";

// Vista previa de la carta compromiso segun la pantalla 08 del analyzer v1.4:
// logo, QR (marcador), switch de idioma propio, Contingencies, 9 condiciones y
// bloques de firma. Solo lectura: no guarda, no envia y no firma. El flujo actual
// (commitment-doc, 8 condiciones) no se toca. Las condiciones salen tal cual la
// plantilla en vivo del mockup ("[LENDER TO COMPLETE…]"), porque el backend todavia
// no tiene donde guardarlas (N24).

import { useEffect, useId, useState } from "react";
import { QrCode } from "lucide-react";
import en from "@/content/en";
import type { Copy } from "@/content/copy";

export type LetterLang = "en" | "es";
type LetterCopy = Copy["commitmentPreview"]["letter"];

/** Datos reales del contrato; null = el API no lo trae (se muestra "—"). */
export interface LetterPreviewData {
  lenderName: string | null;
  lenderContact: string | null;
  reference: string | null;
  /** La identidad del borrower y la direccion solo se muestran tras la aceptacion. */
  accepted: boolean;
  borrowerName: string | null;
  propertyAddress: string | null;
  principal: number | null;
  ratePercent: number | null;
  termMonths: number | null;
  pointsPercent: number | null;
  pointsAmount: number | null;
  closingDate: string | null;
}

// El ingles va en el bundle inicial; el espanol se descarga solo si se elige.
function useLetterCopy(lang: LetterLang): LetterCopy {
  const [es, setEs] = useState<LetterCopy | null>(null);
  useEffect(() => {
    if (lang === "es" && !es) import("@/content/es").then((m) => setEs(m.default.commitmentPreview.letter));
  }, [lang, es]);
  return lang === "es" && es ? es : en.commitmentPreview.letter;
}

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
const usDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { timeZone: "UTC", month: "2-digit", day: "2-digit", year: "numeric" });
};

function ConditionText({ text, fill, blank }: { text: string; fill: string; blank: string }) {
  return (
    <>
      {text.split(/(\{fill\}|\{blank\})/).map((part, i) =>
        part === "{fill}" ? (
          <span key={i} className="rounded-[2px] bg-amber-soft px-1 text-amber">{fill}</span>
        ) : part === "{blank}" ? (
          <span key={i} className="font-semibold text-amber">{blank}</span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function SignatureBlock({ role, name, company, l }: { role: string; name: string | null; company: string | null; l: LetterCopy }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-bold uppercase tracking-[0.6px] text-ink">{role}</div>
      <div className="h-10" />
      <div className="border-b-[1.5px] border-ink" />
      <div className="mt-1 text-[11px] text-ink-2">{l.signature.line}</div>
      <div className="mt-3 border-b border-rule pb-0.5 text-[12px] text-ink">{name ?? <span className="text-ink-2">{l.signature.namePlaceholder}</span>}</div>
      <div className="mt-1 text-[11px] text-ink-2">
        {l.signature.nameTitle}
        {company ? ` · ${company}` : ""}
      </div>
      <div className="mt-4 flex items-end gap-1.5 text-[12px] text-ink-2">
        <span>{l.signature.date}</span>
        <span aria-hidden className="h-4 max-w-[170px] flex-1 border-b-[1.5px] border-ink" />
      </div>
    </div>
  );
}

export default function CommitmentLetterPreview({ data }: { data: LetterPreviewData }) {
  const [lang, setLang] = useState<LetterLang>("en");
  const l = useLetterCopy(lang);
  const selectId = useId();
  const dash = l.empty;

  const borrower = data.accepted ? data.borrowerName ?? dash : l.withheldBorrower;
  const property = data.accepted ? data.propertyAddress ?? dash : l.withheldProperty;
  const points =
    data.pointsPercent != null
      ? `${data.pointsPercent}%${data.pointsAmount != null ? ` · ${money(data.pointsAmount)}` : ""}`
      : data.pointsAmount != null
        ? money(data.pointsAmount)
        : dash;
  const rows: [string, string][] = [
    [l.terms.loanAmount, data.principal != null ? money(data.principal) : dash],
    [l.terms.interestRate, data.ratePercent != null ? `${data.ratePercent}%` : dash],
    [l.terms.term, data.termMonths != null ? `${data.termMonths} ${l.termUnit}` : dash],
    [l.terms.points, points],
    [l.terms.closingDate, (data.closingDate && usDate(data.closingDate)) || dash],
    [l.terms.property, property],
  ];

  return (
    <div className="mx-auto w-full max-w-[816px]">
      {/* Barra fuera de la carta: idioma de la carta (uno por documento) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-bold text-ink">{l.toolbarTitle}</span>
          <span className="rounded-full border border-rule-strong bg-surface-2 px-2 py-0.5 text-[10px] font-bold tracking-[0.4px] text-ink-2">{l.status}</span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={selectId} className="text-[12px] font-semibold text-ink-2">{l.language}</label>
          <select
            id={selectId}
            value={lang}
            onChange={(e) => setLang(e.target.value === "es" ? "es" : "en")}
            className="h-11 rounded-[6px] border border-rule-strong bg-surface px-2 text-[13px] font-semibold text-ink focus-visible:outline-2 focus-visible:outline-accent sm:h-9"
          >
            <option value="en">{l.languages.en}</option>
            <option value="es">{l.languages.es}</option>
          </select>
        </div>
      </div>

      <article lang={lang} className="break-words rounded-[4px] border border-rule bg-surface p-5 text-[13px] leading-[1.55] text-ink shadow-card sm:p-10">
        {/* Membrete */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-3">
          <div className="min-w-0">
            <div className="text-[15px] font-bold">{data.lenderName ?? dash}</div>
            <div className="text-ink-2">{dash}</div>
            <div className="text-ink-2">{data.lenderContact ?? dash}</div>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="text-[22px] font-extrabold leading-none tracking-[-0.5px] text-accent" aria-label="pmL PayMyLoan" role="img">
              pm<span className="text-ink">L</span> <span aria-hidden>👊</span>
            </span>
            <span className="mt-1 text-[11px] text-ink-2">{l.prepared}</span>
          </div>
        </header>

        <h2 className="mt-5 text-[17px] font-extrabold tracking-[0.3px]">{l.title}</h2>
        <p className="mt-1 text-[12px] text-ink-2">
          {l.date}: {dash} · {l.ref}: {data.reference ?? dash}
        </p>

        <p className="mt-4">
          <b>{l.borrower}:</b> {borrower}
          <br />
          <b>{l.property}:</b> {property}
        </p>

        <table className="mt-3 w-full table-fixed border-collapse border border-rule text-[13px]">
          <tbody>
            {rows.map(([name, value]) => (
              <tr key={name} className="border-b border-rule last:border-b-0">
                <td className="w-[45%] border-r border-rule bg-surface-2 px-3 py-2 font-semibold">{name}</td>
                <td className="px-3 py-2">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="mt-4">
          <h3 className="font-bold">{l.contingenciesTitle}</h3>
          <p>{l.contingencies}</p>
        </section>

        <section className="mt-4">
          <h3 className="font-bold">{l.conditionsTitle}</h3>
          <p>{l.conditionsInstruction}</p>
          <ol className="mt-1 list-none p-0">
            {l.conditions.map((c, i) => (
              <li key={i} className="mt-1">
                {i + 1}. <b>{c.title}</b> <ConditionText text={c.text} fill={c.fill} blank={l.blank} />
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-4">
          <h3 className="font-bold">{l.disclosuresTitle}</h3>
          <p>{l.disclosures}</p>
        </section>

        {/* Firmas: lender a la izquierda, borrower a la derecha; QR al lado */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <SignatureBlock role={l.signature.lender} name={null} company={data.lenderName} l={l} />
          <SignatureBlock role={l.signature.borrower} name={data.accepted ? data.borrowerName : null} company={null} l={l} />
          <a
            href="https://paymyloan.ai"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={l.visit}
            className="flex flex-col items-end gap-1 text-[11px] font-semibold text-accent no-underline sm:col-span-2 lg:col-span-1"
          >
            <span role="img" aria-label={l.qrAlt} className="flex h-24 w-24 items-center justify-center rounded-[6px] border-2 border-dashed border-rule-strong bg-surface-2 text-ink-2">
              <QrCode size={40} aria-hidden />
            </span>
            <span>{l.site} · paymyloan.ai</span>
          </a>
        </div>

        <footer className="mt-5 text-right text-[11px] text-ink-2">{l.page}</footer>
      </article>
    </div>
  );
}
