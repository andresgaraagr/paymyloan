"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSite } from "@/app/components/layout/SiteShell";

const ADDRESS_KEY = "pml-guest-address";

export function readGuestAddress(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(ADDRESS_KEY) ?? "";
}

export function clearGuestAddress() {
  sessionStorage.removeItem(ADDRESS_KEY);
}

/** Caja "Type in the Address" del landing de prestatario. Abre el demo público del Deal Analyzer. */
export default function TryItNow() {
  const { t } = useSite();
  const box = t.uiV12.tryNow;
  const router = useRouter();
  const [address, setAddress] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = address.trim();
    if (value) {
      // Con dirección: el demo se salta el tutorial y la precarga en el paso de propiedad.
      sessionStorage.setItem(ADDRESS_KEY, value);
      router.push("/publicDemo?flow=borrower&skipTour=1");
      return;
    }
    // Sin dirección: se limpia cualquier dirección vieja y el demo arranca con su tutorial normal.
    clearGuestAddress();
    router.push("/publicDemo?flow=borrower");
  };

  return (
    <section className="mx-auto w-full max-w-[1100px] px-6 py-16" aria-labelledby="try-now-title">
      <div className="mb-2 text-[12px] font-bold uppercase tracking-[1px] text-accent">{box.eyebrow}</div>
      <h2 id="try-now-title" className="mb-3 text-[32px] font-black leading-[1.12] tracking-[-0.8px] text-ink sm:text-[38px]">
        {box.title}
      </h2>
      <p className="mb-2 max-w-[640px] text-[17px] leading-relaxed text-ink-2">{box.sub}</p>
      <p className="mb-8 text-[15px] font-semibold text-ink">{box.tagline}</p>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_280px]">
        <form onSubmit={onSubmit} className="rounded-xl border border-rule bg-surface p-5 shadow-card">
          <label htmlFor="try-address" className="mb-2 block text-[13px] font-bold text-ink">
            {box.addressLabel}
          </label>
          <input
            id="try-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={box.addressPh}
            autoComplete="street-address"
            className="mb-4 w-full rounded-lg border border-rule bg-bg px-3 py-3 text-[15px] text-ink outline-none focus:border-accent"
          />
          <button type="submit" className="w-full rounded-lg bg-accent px-4 py-3 text-[16px] font-bold text-white hover:opacity-90 sm:w-auto">
            {box.cta}
          </button>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-3">{box.guestNote}</p>
        </form>

        <aside className="rounded-xl border border-dashed border-rule-strong bg-surface-2 p-4" aria-label={box.exampleLabel}>
          <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3">{box.exampleLabel}</div>
          <div className="text-[15px] font-extrabold text-ink">{box.exampleAddress}</div>
          <div className="mb-3 text-[12px] text-ink-3">{box.exampleMeta}</div>
          <div className="text-[13px] font-bold text-ink">{box.exampleRequest}</div>
          <div className="text-[13px] text-ink-2">{box.exampleArv}</div>
          <div className="mb-3 text-[13px] font-bold text-accent">{box.exampleLtv}</div>
          <div className="text-[11px] text-ink-3">{box.exampleFlow}</div>
        </aside>
      </div>
      <p className="mt-6 max-w-[720px] text-[12px] leading-relaxed text-ink-3">{box.disclaimer}</p>
    </section>
  );
}
