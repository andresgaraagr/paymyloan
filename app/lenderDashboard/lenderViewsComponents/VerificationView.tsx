"use client";

import { useState, useEffect } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import EntityDocuments, { ENTITY_MAX_BYTES, uploadEntityDocuments } from "@/app/components/ambos/EntityDocuments";
import FileDropzone from "@/app/components/ui/FileDropzone";
import type { LenderCompany } from "@/app/types/api";
import { apiErrorMessage, apiErrorFromBody } from "@/app/lib/apiErrors";
import { notify } from "@/app/components/ambos/Toast";
import { apiErrorText } from "@/app/lib/liveCopy";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function VerificationView() {
  const { t, lang } = useSite();
  const isEs = lang === "es";

  const [selectedTier, setSelectedTier] = useState<"business" | "full">("business");
  
  // Estados del formulario
  const [entityName, setEntityName] = useState("");
  const [entityType, setEntityType] = useState("LLC");
  const [ein, setEin] = useState("");
  const [stateOfFormation, setStateOfFormation] = useState("");
  const [address, setAddress] = useState("");
  const [signatoryName, setSignatoryName] = useState("");
  const [signatoryTitle, setSignatoryTitle] = useState("");
  // Solo mientras no hay entidad; con entidad, EntityDocuments sube al momento.
  const [files, setFiles] = useState<File[]>([]);

  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [companies, setCompanies] = useState<LenderCompany[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Cargar las entidades del lender
  useEffect(() => {
    async function fetchCompanies() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const meRes = await fetch(`${BASE_URL}/api/lenders/me`, { headers: { Authorization: `Bearer ${token}` } });
        const meJson = await meRes.json();
        const list: LenderCompany[] = (meJson.success && meJson.data?.lenderCompanies) || [];
        setCompanies(list);
        if (list.length > 0) setCompanyId(list[0].id);
        else setIsLoading(false);
      } catch (err) {
        console.error("Error fetching lender companies", err);
        setIsLoading(false);
      }
    }
    fetchCompanies();
  }, []);

  // Cargar el estado de verificación de la entidad seleccionada
  useEffect(() => {
    const comp = companies.find((c) => c.id === companyId);
    if (!comp) return;
    let current = true;
    async function fetchStatus() {
      try {
        const token = localStorage.getItem("accessToken") || "";
        const res = await fetch(`${BASE_URL}/api/lenders/me/companies/${companyId}/verification`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!json.success) throw apiErrorFromBody(json, res.status);
        if (!current) return;
        const v = json.data;
        setError(null);
        // Pre-llenar con la última solicitud o, si no hay, con la empresa
        setEntityName(v?.entityName || comp!.companyName || "");
        setEin(v?.ein || comp!.ein || "");
        setAddress(comp!.addressLine1 || "");
        setVerificationStatus(v?.status ?? null); // PENDING, APPROVED, REJECTED
        setRejectionReason(v?.rejectionReason ?? null);
        setEntityType(v?.entityType || "LLC");
        setStateOfFormation(v?.stateOfFormation || "");
        setSignatoryName(v?.signatoryName || "");
        setSignatoryTitle(v?.signatoryTitle || "");
        setLoadedId(companyId);
      } catch (err) {
        console.error("Error fetching verification status", err);
        if (current) setError(apiErrorText(err));
      } finally {
        if (current) setIsLoading(false);
      }
    }
    fetchStatus();
    return () => { current = false; };
  }, [companyId, companies]);

  // 2. Enviar verificación
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const token = localStorage.getItem("accessToken") || "";
      const headers = { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      };

      let currentCompanyId = companyId;

      // Si no tiene empresa registrada en la plataforma, la creamos primero
      if (!currentCompanyId) {
        const createRes = await fetch(`${BASE_URL}/api/lenders/me/companies`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            companyName: entityName,
            ein,
            addressLine1: address || "No address provided",
            city: "N/A", 
            state: "XX", 
            postalCode: "00000"
          })
        });
        const createJson = await createRes.json();
        if (!createJson.success) throw apiErrorFromBody(createJson, createRes.status);
        currentCompanyId = createJson.data.id;
        // Si el envío de abajo falla, el reintento reutiliza esta empresa
        setCompanyId(currentCompanyId);
        setLoadedId(currentCompanyId);
      }

      // Antes de la solicitud, para que el admin ya los vea al revisarla.
      if (files.length) {
        // Se vacía antes: si fallan, se vuelven a elegir en el panel de la entidad (ya creada).
        setFiles([]);
        await uploadEntityDocuments(currentCompanyId!, files);
      }

      // Enviar la solicitud formal de verificación al Admin
      const verifRes = await fetch(`${BASE_URL}/api/lenders/me/companies/${currentCompanyId}/verification`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          entityName,
          entityType: entityType.toUpperCase(),
          ein,
          stateOfFormation,
          signatoryName,
          signatoryTitle
        })
      });
      const verifJson = await verifRes.json();
      
      if (verifJson.success) {
        setVerificationStatus(verifJson.data.status);
        notify("success", t.forms.toasts.verificationSent);
      } else {
        throw apiErrorFromBody(verifJson, verifRes.status);
      }
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-10 text-center text-ink-3">Cargando estado de verificación...</div>;
  }

  // Mientras no cargue el estado de la entidad elegida, el formulario no es editable
  const isSwitching = companyId !== loadedId;
  const isReadOnly = isSwitching || verificationStatus === "PENDING" || verificationStatus === "APPROVED";

  return (
    <div className="animate-in fade-in duration-300 max-w-[700px]">
      <div className="mb-[4px] text-[22px] font-[800] tracking-[-0.3px] text-ink">
        {isEs ? "Verificación de Prestamista" : "Lender Verification"}
      </div>
      <div className="mb-[24px] text-[13px] text-ink-3">
        {isEs 
          ? "Verifica tu identidad y entidad para desbloquear acceso completo como prestamista en PayMyLoan.ai" 
          : "Verify your identity and entity to unlock full lender access on PayMyLoan.ai"}
      </div>

      {error && (
        <div className="mb-[20px] rounded-[8px] border border-red-900/50 bg-red-900/10 px-[16px] py-[12px] text-[13px] text-red-500">
          {error}
        </div>
      )}

      {companies.length > 1 && (
        <div className="mb-[20px] flex flex-col gap-[5px]">
          <label htmlFor="verification-company" className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
            {isEs ? "Entidad" : "Entity"}
          </label>
          <select id="verification-company" value={companyId ?? ""} onChange={(e) => { setError(null); setCompanyId(e.target.value); }} disabled={isSubmitting} className="w-full cursor-pointer rounded-[6px] border border-rule bg-surface px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent">
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.companyName} ({c.ein})</option>
            ))}
          </select>
        </div>
      )}

      {/* Steps (Progreso) */}
      <div className="mb-[28px] flex">
        <div className="relative flex flex-1 flex-col items-center">
          <div className="absolute left-[50%] right-[-50%] top-[16px] h-[2px] bg-accent"></div>
          <div className="relative z-10 mb-[6px] flex h-[32px] w-[32px] items-center justify-center rounded-full bg-accent text-[13px] font-[700] text-white">✓</div>
          <div className="text-center text-[11px] font-[700] text-accent">{isEs ? "Cuenta creada" : "Account created"}</div>
        </div>
        <div className="relative flex flex-1 flex-col items-center">
          <div className="absolute left-[50%] right-[-50%] top-[16px] h-[2px] bg-accent"></div>
          <div className="relative z-10 mb-[6px] flex h-[32px] w-[32px] items-center justify-center rounded-full bg-accent text-[13px] font-[700] text-white">✓</div>
          <div className="text-center text-[11px] font-[700] text-accent">{isEs ? "Perfil de inversión" : "Lending profile"}</div>
        </div>
        <div className="relative flex flex-1 flex-col items-center">
          <div className={`absolute left-[50%] right-[-50%] top-[16px] h-[2px] ${verificationStatus === 'APPROVED' ? 'bg-accent' : 'bg-rule'}`}></div>
          <div className={`relative z-10 mb-[6px] flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 ${verificationStatus ? 'border-accent bg-accent text-white' : 'border-accent bg-surface text-accent'} text-[13px] font-[700]`}>
            {verificationStatus ? '✓' : '3'}
          </div>
          <div className={`text-center text-[11px] font-[700] ${verificationStatus ? 'text-accent' : 'text-accent'}`}>{isEs ? "Verificación" : "Verification"}</div>
        </div>
        <div className="relative flex flex-1 flex-col items-center">
          <div className={`relative z-10 mb-[6px] flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 ${verificationStatus === 'APPROVED' ? 'border-accent bg-accent text-white' : 'border-rule bg-surface text-ink-3'} text-[13px] font-[700]`}>
            {verificationStatus === 'APPROVED' ? '✓' : '4'}
          </div>
          <div className={`text-center text-[11px] font-[600] ${verificationStatus === 'APPROVED' ? 'text-accent' : 'text-ink-3'}`}>{isEs ? "Completado" : "Complete"}</div>
        </div>
      </div>

      {/* Tier Cards */}
      <div className="mb-[24px] grid grid-cols-1 gap-[14px] md:grid-cols-2">
        <div 
          onClick={() => setSelectedTier("business")}
          className={`cursor-pointer rounded-[10px] border-2 p-[18px_20px] transition-all ${selectedTier === "business" ? "border-accent bg-accent-soft" : "border-rule hover:border-accent"}`}
        >
          <span className="mb-[10px] inline-block rounded-[10px] bg-success-soft px-[10px] py-[3px] text-[11px] font-[700] text-success">
            {isEs ? "Negocio Verificado" : "Business Verified"}
          </span>
          <div className="mb-[6px] text-[14px] font-[700] text-ink">
            {isEs ? "Verificación de entidad" : "Entity verification"}
          </div>
          <div className="mb-[10px] text-[12px] leading-[1.7] text-ink-2">
            {isEs ? "Verifica tu entidad prestamista. Requerido para hacer ofertas." : "Verify your lending entity. Required to make offers on deals."}
          </div>
          <ul className="flex flex-col gap-[6px] text-[12px] text-ink-2">
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Nombre de entidad + tipo" : "Entity name + type"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "EIN / RFC (Tax ID)" : "EIN / Tax ID"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Estado de formación" : "State of formation"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Acta constitutiva" : "Articles of organization"}</li>
          </ul>
        </div>
        <div 
          onClick={() => setSelectedTier("full")}
          className={`cursor-pointer rounded-[10px] border-2 p-[18px_20px] transition-all ${selectedTier === "full" ? "border-accent bg-accent-soft" : "border-rule hover:border-accent"}`}
        >
          <span className="mb-[10px] inline-block rounded-[10px] bg-brand-dark px-[10px] py-[3px] text-[11px] font-[700] text-white">
            {isEs ? "Completamente Verificado" : "Fully Verified"}
          </span>
          <div className="mb-[6px] text-[14px] font-[700] text-ink">
            {isEs ? "Identidad + entidad" : "Identity + entity"}
          </div>
          <div className="mb-[10px] text-[12px] leading-[1.7] text-ink-2">
            {isEs ? "Agrega verificación de identidad para ser Completamente Verificado — el nivel más alto de confianza." : "Add personal identity verification to become Fully Verified — highest trust tier."}
          </div>
          <ul className="flex flex-col gap-[6px] text-[12px] text-ink-2">
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Todo lo de Negocio Verificado" : "Everything in Business Verified"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Dirección personal + Fecha nac." : "Personal address + DOB"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "SSN (encriptado AES-256)" : "SSN (encrypted AES-256)"}</li>
            <li className="flex gap-[6px] before:font-[700] before:text-accent before:content-['✓']">{isEs ? "Identificación oficial con foto" : "Government-issued photo ID"}</li>
          </ul>
        </div>
      </div>

      {/* Formulario */}
      <div className="mb-[20px] rounded-[10px] border border-rule bg-surface p-[24px]">
        <div className="mb-[4px] flex items-center justify-between">
          <div className="text-[15px] font-[700] text-ink">
            {isEs ? "Negocio Verificado — Información de la entidad" : "Business Verified — Entity information"}
          </div>
          {verificationStatus && (
            <span className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${verificationStatus === 'APPROVED' ? 'bg-success-soft text-success' : verificationStatus === 'PENDING' ? 'bg-amber-soft text-amber' : 'bg-crit-soft text-crit'}`}>
              {verificationStatus}
            </span>
          )}
        </div>
        
        {!isSwitching && verificationStatus === "REJECTED" && rejectionReason && (
          <div className="mb-[16px] rounded-[8px] border border-[#fecaca] bg-crit-soft px-[14px] py-[10px] text-[13px] text-[#991b1b]">
            <span className="font-[700]">{isEs ? "Motivo del rechazo: " : "Reason for rejection: "}</span>
            {rejectionReason}
          </div>
        )}

        <div className="mb-[20px] text-[13px] text-ink-3">
          {isEs ? "Esta información se usa para verificar tu entidad. No se comparte con prestatarios." : "This information is used to verify your lending entity. It is not shared with borrowers."}
        </div>

        <div className="mb-[6px] grid grid-cols-1 gap-[14px] md:grid-cols-2">
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Nombre legal de la entidad" : "Legal entity name"}
            </label>
            <input type="text" value={entityName} onChange={(e) => setEntityName(e.target.value)} disabled={isReadOnly} placeholder={isEs ? "ej. Moore Capital LLC" : "e.g. Moore Capital LLC"} className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Tipo de entidad" : "Entity type"}
            </label>
            <select value={entityType} onChange={(e) => setEntityType(e.target.value)} disabled={isReadOnly} className="w-full cursor-pointer rounded-[6px] border border-rule bg-surface px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50">
              <option value="LLC">LLC</option>
              <option value="CORPORATION">Corporation</option>
              <option value="LP">LP</option>
              <option value="TRUST">Trust</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="OTHER">{isEs ? "Otro" : "Other"}</option>
            </select>
          </div>
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "EIN / RFC (Tax ID)" : "EIN / Tax ID"}
            </label>
            <input type="text" value={ein} onChange={(e) => setEin(e.target.value)} disabled={isReadOnly} placeholder="XX-XXXXXXX" className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Estado de formación" : "State of formation"}
            </label>
            <input type="text" value={stateOfFormation} onChange={(e) => setStateOfFormation(e.target.value)} disabled={isReadOnly} placeholder={isEs ? "Ej. TN" : "e.g. TN"} className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
          <div className="flex flex-col gap-[5px] md:col-span-2">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Dirección del negocio" : "Business address"}
            </label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} disabled={isReadOnly} placeholder={isEs ? "Calle, ciudad, estado, ZIP" : "Street address, city, state, ZIP"} className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Nombre del firmante" : "Signatory name"}
            </label>
            <input type="text" value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} disabled={isReadOnly} placeholder={isEs ? "¿Quién firma por la entidad?" : "Who signs on behalf of the entity?"} className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] font-[700] uppercase tracking-[0.4px] text-ink-3">
              {isEs ? "Puesto del firmante" : "Signatory title"}
            </label>
            <input type="text" value={signatoryTitle} onChange={(e) => setSignatoryTitle(e.target.value)} disabled={isReadOnly} placeholder={isEs ? "ej. Director General, CEO" : "e.g. Managing Member, CEO"} className="w-full rounded-[6px] border border-rule px-[12px] py-[9px] font-sans text-[13px] text-ink outline-none focus:border-accent disabled:bg-gray-50" />
          </div>
        </div>

        <div className="mt-[16px]">
          {companyId ? (
            <EntityDocuments key={companyId} companyId={companyId} />
          ) : (
            <FileDropzone files={files} onChange={setFiles} isEs={isEs} disabled={isSubmitting} maxBytes={ENTITY_MAX_BYTES} />
          )}
        </div>

        {/* Nota de Seguridad */}
        <div className="mb-[16px] mt-6 flex gap-[8px] rounded-[7px] border border-rule bg-bg p-[10px_12px] text-[11px] leading-[1.7] text-ink-2">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="mt-[2px] shrink-0"><rect x="2" y="6" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.2"/><path d="M4 6V4a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.2"/></svg>
          {isEs 
            ? "Tu EIN y documentos están encriptados en reposo y se usan solo para verificación. Nunca se comparten con prestatarios." 
            : "Your EIN and entity documents are encrypted at rest and used only for verification purposes. They are never shared with borrowers."}
        </div>

        {/* Botones de Acción */}
        {!isReadOnly && (
          <div className="flex gap-[10px]">
            <button className="flex-1 cursor-pointer rounded-[6px] border-2 border-rule-strong bg-surface p-[12px] font-sans text-[13px] font-[700] text-accent hover:bg-bg transition-colors">
              {isEs ? "Guardar borrador" : "Save draft"}
            </button>
            <button onClick={handleSubmit} disabled={isSubmitting} className="flex-[2] cursor-pointer rounded-[6px] border-none bg-accent p-[12px] font-sans text-[14px] font-[700] text-white hover:opacity-90 transition-colors disabled:opacity-50">
              {isSubmitting ? "Enviando..." : (isEs ? "Enviar para verificación" : "Submit for verification")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}