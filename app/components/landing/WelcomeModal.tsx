"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSite } from "@/app/components/layout/SiteShell";
import { X } from "lucide-react";

export default function WelcomeModal() {
  const { t, setAppMode, lang, setLang } = useSite();
  const m = t.welcomeModal;
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem("pml-welcome-seen");
    if (!seen) {
      // Forzamos el idioma inicial en ingles si es la primera visita
      setLang("en");
      setIsOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChoice = (choice: "lender" | "borrower" | "signin") => {
    localStorage.setItem("pml-welcome-seen", "true");
    if (choice !== "signin") {
      localStorage.setItem("pml-intent", choice);
    }
    setIsOpen(false);
    if (choice === "signin") {
      router.push("/login");
    } else if (choice === "lender") {
      router.push("/Lender");
    } else if (choice === "borrower") {
      router.push("/Borrower");
    }
  };

  const handleClose = () => {
    localStorage.setItem("pml-welcome-seen", "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-brand-dark/60 p-4 backdrop-blur-md">
      <div className="relative w-[90vw] md:w-[70vw] lg:w-[50vw] max-w-[800px] animate-in fade-in zoom-in-95 duration-300 rounded-2xl bg-surface px-6 py-12 text-center shadow-[0_20px_60px_rgba(10,37,64,0.18)] sm:px-16">
        
        {/* Boton de Cerrar */}
        <button
          onClick={handleClose}
          className="absolute left-5 top-5 flex h-8 min-w-8 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>

        {/* Toggle de Idioma */}
        <button
          type="button"
          onClick={() => setLang(lang === "es" ? "en" : "es")}
          className="absolute right-5 top-5 flex h-8 min-w-8 items-center justify-center rounded-md border border-rule bg-surface-2 px-2 text-[11px] font-bold text-ink-3 transition-colors hover:border-accent hover:text-ink"
        >
          {lang === "es" ? "EN" : "ES"}
        </button>

        {/* Cabecera con Mascota y Titulo */}
        <div className="mb-8 flex flex-col sm:flex-row items-center justify-center gap-6 sm:text-left">
          <div className="shrink-0">
            <Image 
              src="/mascot/saludando.png" 
              alt="Mascota saludando" 
              width={90} 
              height={90} 
              className="object-contain"
            />
          </div>
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-accent">
              {m.brand}{m.brandSuffix}
            </div>
            <h2 className="mb-2 text-[26px] font-extrabold leading-[1.2] tracking-tight text-ink">
              {m.question}
            </h2>
            <p className="text-[14px] text-ink-3">
              {m.tagline}
            </p>
          </div>
        </div>

        {/* Opciones Principales */}
        <div className="mb-6 flex flex-col gap-3">
          {/* Opcion Prestamista */}
          <button
            onClick={() => handleChoice("lender")}
            className="group flex w-full items-center gap-5 rounded-xl border-2 border-rule bg-bg p-5 text-left transition-all hover:border-accent hover:bg-accent-soft/40"
          >
            <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-xl bg-accent-soft text-2xl font-black transition-colors group-hover:bg-accent group-hover:text-white">
              {m.lender.icon}
            </div>
            <div className="flex-1">
              <div className="mb-1 text-[17px] font-bold text-ink">{m.lender.title}</div>
              <div className="text-[14px] text-ink-2">{m.lender.sub}</div>
            </div>
            <div className="text-xl text-accent transition-transform group-hover:translate-x-1">&rarr;</div>
          </button>

          {/* Opcion Prestatario */}
          <button
            onClick={() => handleChoice("borrower")}
            className="group flex w-full items-center gap-5 rounded-xl border-2 border-rule bg-bg p-5 text-left transition-all hover:border-accent hover:bg-accent-soft/40"
          >
            <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-xl bg-accent-soft text-2xl font-black transition-colors group-hover:bg-accent group-hover:text-white">
              {m.borrower.icon}
            </div>
            <div className="flex-1">
              <div className="mb-1 text-[17px] font-bold text-ink">{m.borrower.title}</div>
              <div className="text-[14px] text-ink-2">{m.borrower.sub}</div>
            </div>
            <div className="text-xl text-accent transition-transform group-hover:translate-x-1">&rarr;</div>
          </button>
        </div>

        {/* Boton Iniciar Sesion */}
        <div className="border-t border-rule pt-5">
          <button
            onClick={() => handleChoice("signin")}
            className="text-[13px] font-semibold text-accent transition-colors hover:text-ink"
          >
            {t.form.haveAccount} {m.signin.title} &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}