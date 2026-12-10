"use client";

import { useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import FileDropzone from "@/app/components/ui/FileDropzone";
import { ENTITY_MAX_BYTES, uploadEntityDocuments } from "@/app/components/ambos/EntityDocuments";
import { FieldError, FormMessage } from "@/app/components/ambos/FormFeedback";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type Rule, type ValidationError } from "@/app/lib/validation";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface EntityCreationProps {
  onSuccess: () => void;
}

type Field = "companyName" | "ein" | "contactPhone" | "addressLine1" | "city" | "state" | "postalCode" | "stateOfFormation";

// Mismas reglas que POST /lenders/me/companies y /verification (EIN XX-XXXXXXX, estado 2 letras, telefono 10 digitos).
const SCHEMA: Record<Field, Rule[]> = {
  companyName: [rules.required],
  ein: [rules.required, rules.ein],
  contactPhone: [rules.phone],
  addressLine1: [rules.required],
  city: [rules.required],
  state: [rules.required, rules.state],
  postalCode: [rules.required],
  stateOfFormation: [rules.required, rules.state],
};

export default function EntityCreation({ onSuccess }: EntityCreationProps) {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const m = t.forms.entity;

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, ValidationError>>>({});
  const [error, setError] = useState<string | null>(null);
  // Resultado tras guardar: se muestra con el formulario ya cerrado.
  const [notice, setNotice] = useState<{ type: "success" | "warning"; text: string } | null>(null);

  const [formData, setFormData] = useState({
    companyName: "",
    ein: "",
    contactPhone: "",
    contactEmail: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: ""
  });
  // Datos que exige la solicitud de verificación (se envía al crear la entidad)
  const emptyVerification = { entityType: "LLC", stateOfFormation: "", signatoryName: "", signatoryTitle: "" };
  const [verification, setVerification] = useState(emptyVerification);

  const handleVerificationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setVerification({ ...verification, [e.target.name]: e.target.value });
    setFieldErrors((f) => ({ ...f, [e.target.name]: undefined }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFieldErrors((f) => ({ ...f, [e.target.name]: undefined }));
  };

  const fieldMsg = (k: Field) => validationMessage(t.validation, fieldErrors[k]);
  const errorProps = (k: Field) => ({
    "aria-invalid": fieldErrors[k] ? true : undefined,
    "aria-describedby": fieldErrors[k] ? `entity-${k}-error` : undefined,
    className: `${inputClass} ${fieldErrors[k] ? "border-crit" : ""}`,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const errs = validate(
      { ...formData, contactPhone: formData.contactPhone.replace(/\D/g, ""), stateOfFormation: verification.stateOfFormation },
      SCHEMA,
    );
    setFieldErrors(errs);
    if (hasErrors(errs)) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("accessToken") || "";
      
      // Limpiamos el telefono para enviar solo los 10 digitos
      const cleanedPhone = formData.contactPhone.replace(/\D/g, "");

      const res = await fetch(`${BASE_URL}/api/lenders/me/companies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          contactPhone: cleanedPhone || undefined,
          contactEmail: formData.contactEmail.trim() || undefined
        })
      });

      await throwIfNotOk(res);
      const json = await res.json();

      {
        // La empresa ya existe: si los documentos fallan, se suben después desde el detalle.
        // Van antes de la solicitud para que el admin ya los vea al revisarla.
        const docsError = files.length
          ? await uploadEntityDocuments(json.data.id, files).then(() => null, (err: unknown) => apiErrorMessage(t.apiErrors, err))
          : null;

        // La empresa ya existe: si este envío falla, se reintenta desde Verificación
        const verifRes = await fetch(`${BASE_URL}/api/lenders/me/companies/${json.data.id}/verification`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            entityName: formData.companyName,
            ein: formData.ein,
            entityType: verification.entityType,
            stateOfFormation: verification.stateOfFormation,
            signatoryName: verification.signatoryName.trim() || undefined,
            signatoryTitle: verification.signatoryTitle.trim() || undefined
          })
        }).then(throwIfNotOk).then(() => null, (err: unknown) => err);

        let text = verifRes === null ? m.created : m.createdNotSubmitted.replace("{reason}", apiErrorMessage(t.apiErrors, verifRes));
        if (docsError) {
          text += isEs ? ` No se pudieron subir los documentos: ${docsError} Súbelos desde el detalle de la entidad.` : ` Documents could not be uploaded: ${docsError} Upload them from the entity details.`;
        }
        setNotice({ type: verifRes === null && !docsError ? "success" : "warning", text });
        setFiles([]);
        setVerification(emptyVerification);
        setIsOpen(false);
        setFormData({
          companyName: "",
          ein: "",
          contactPhone: "",
          contactEmail: "",
          addressLine1: "",
          addressLine2: "",
          city: "",
          state: "",
          postalCode: ""
        });
        onSuccess(); // Refresca la lista en el componente padre
      }
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err, { generic: m.errorCreate }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full rounded-[6px] border border-[#e6ebf1] bg-white px-[12px] py-[9px] font-sans text-[13px] text-[#0a2540] outline-none transition-colors focus:border-[#635bff]";
  const labelClass = "mb-[5px] block text-[11px] font-[700] uppercase tracking-[0.4px] text-[#8898aa]";

  if (!isOpen) {
    return (
      <>
      {notice && <FormMessage type={notice.type} className="mb-[12px]">{notice.text}</FormMessage>}
      <button 
        onClick={() => { setIsOpen(true); setNotice(null); }}
        className="mb-[20px] cursor-pointer rounded-[6px] border border-[#635bff] bg-[#f0efff] px-[16px] py-[8px] font-sans text-[13px] font-[700] text-[#635bff] transition-colors hover:bg-[#e0deff]"
      >
        + {m.openButton}
      </button>
      </>
    );
  }

  return (
    <div className="mb-[24px] rounded-[10px] border border-[#e6ebf1] bg-white p-[20px] shadow-sm">
      <div className="mb-[16px] text-[15px] font-[700] text-[#0a2540]">
        {m.title}
      </div>
      
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[14px]">
        <FormMessage type="error">{error}</FormMessage>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px]">
          <div>
            <label className={labelClass}>{m.companyName}</label>
            <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} {...errorProps("companyName")} placeholder={m.companyNamePh} />
            <FieldError id={`entity-companyName-error`} message={fieldMsg("companyName")} />
          </div>
          <div>
            <label className={labelClass}>EIN / Tax ID</label>
            <input type="text" name="ein" value={formData.ein} onChange={handleChange} {...errorProps("ein")} placeholder="XX-XXXXXXX" />
            <FieldError id={`entity-ein-error`} message={fieldMsg("ein")} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>{m.addressLine1}</label>
            <input type="text" name="addressLine1" value={formData.addressLine1} onChange={handleChange} {...errorProps("addressLine1")} placeholder="100 Congress Ave" />
            <FieldError id={`entity-addressLine1-error`} message={fieldMsg("addressLine1")} />
          </div>
          <div>
            <label className={labelClass}>{m.addressLine2}</label>
            <input type="text" name="addressLine2" value={formData.addressLine2} onChange={handleChange} className={inputClass} placeholder={m.addressLine2Ph} />
          </div>
          <div>
            <label className={labelClass}>{m.contactPhone}</label>
            <input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleChange} {...errorProps("contactPhone")} placeholder="5125550100" />
            <FieldError id={`entity-contactPhone-error`} message={fieldMsg("contactPhone")} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>{isEs ? "Correo de contacto" : "Contact Email"}</label>
            <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} className={inputClass} placeholder="contact@company.com" />
          </div>
          <div>
            <label className={labelClass}>{m.city}</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} {...errorProps("city")} placeholder="Austin" />
            <FieldError id={`entity-city-error`} message={fieldMsg("city")} />
          </div>
          <div className="grid grid-cols-2 gap-[14px]">
            <div>
              <label className={labelClass}>{m.state}</label>
              <input type="text" name="state" maxLength={2} value={formData.state} onChange={handleChange} {...errorProps("state")} placeholder="TX" />
            <FieldError id={`entity-state-error`} message={fieldMsg("state")} />
            </div>
            <div>
              <label className={labelClass}>{m.postalCode}</label>
              <input type="text" name="postalCode" value={formData.postalCode} onChange={handleChange} {...errorProps("postalCode")} placeholder="78701" />
            <FieldError id={`entity-postalCode-error`} message={fieldMsg("postalCode")} />
            </div>
          </div>
          <div>
            <label className={labelClass}>{m.entityType}</label>
            <select name="entityType" value={verification.entityType} onChange={handleVerificationChange} className={inputClass}>
              <option value="LLC">LLC</option>
              <option value="CORPORATION">Corporation</option>
              <option value="LP">LP</option>
              <option value="TRUST">Trust</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="OTHER">{m.other}</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>{m.stateOfFormation}</label>
            <input type="text" name="stateOfFormation" maxLength={2} value={verification.stateOfFormation} onChange={handleVerificationChange} {...errorProps("stateOfFormation")} placeholder="TX" />
            <FieldError id={`entity-stateOfFormation-error`} message={fieldMsg("stateOfFormation")} />
          </div>
          <div>
            <label className={labelClass}>{m.signatoryName}</label>
            <input type="text" name="signatoryName" maxLength={120} value={verification.signatoryName} onChange={handleVerificationChange} className={inputClass} placeholder={m.optional} />
          </div>
          <div>
            <label className={labelClass}>{m.signatoryTitle}</label>
            <input type="text" name="signatoryTitle" maxLength={120} value={verification.signatoryTitle} onChange={handleVerificationChange} className={inputClass} placeholder={m.optional} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{isEs ? "Documentos de la entidad (opcional)" : "Entity documents (optional)"}</label>
          <FileDropzone files={files} onChange={setFiles} isEs={isEs} disabled={isSubmitting} maxBytes={ENTITY_MAX_BYTES} />
        </div>

        <div className="mt-[8px] flex justify-end gap-[10px] border-t border-[#f0f4f8] pt-[16px]">
          <button 
            type="button"
            onClick={() => setIsOpen(false)}
            className="cursor-pointer rounded-[6px] border border-[#e6ebf1] bg-white px-[16px] py-[8px] font-sans text-[13px] font-[600] text-[#425466] transition-colors hover:bg-[#f6f9fc]"
          >
            {m.cancel}
          </button>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-[6px] border-none bg-[#635bff] px-[16px] py-[8px] font-sans text-[13px] font-[700] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? m.saving : m.save}
          </button>
        </div>
      </form>
    </div>
  );
}