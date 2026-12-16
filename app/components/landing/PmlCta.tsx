"use client";

import { useSite } from "../layout/SiteShell";
import PreRegisterForm from "./PreRegisterForm";
export default function PmlCta() {
  const { t } = useSite();
  const c = t.pmlCta;

  return (
    <section id="early-access" className="mx-auto mb-24 max-w-[1100px] px-6 lg:px-14">
      <div className="relative isolate flex flex-col items-center justify-between gap-10 overflow-hidden rounded-[20px] px-8 py-14 sm:px-12 md:flex-row md:py-20 lg:px-20 shadow-2xl">
        {/* Fondo siempre oscuro con los tokens del modo oscuro. Va en una capa aparte para que el formulario siga los tokens de la pagina. */}
        <div aria-hidden className="pml-on-dark absolute inset-0 -z-10 bg-bg" />
        <div className="pml-on-dark flex-1 shrink-0 text-center md:text-left">
          <h2 className="mb-3 text-[42px] font-black leading-[1.1] tracking-[-1px] text-ink">
            {c.title1}<br />{c.title2}
          </h2>
          <p className="text-base text-ink-2">
            <strong className="text-ink">{c.brand}</strong>{c.brandSuffix}<br />
            {c.desc}
          </p>
        </div>
        
        <div className="w-full max-w-[420px] shrink-0">
          <PreRegisterForm />
        </div>
      </div>
    </section>
  );
}