"use client";

import { useCallback, useEffect, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import FileDropzone from "@/app/components/ui/FileDropzone";
import { api, toList } from "@/app/lib/apiFetch";
import { apiErrorMessage } from "@/app/lib/apiErrors";
import { openDoc } from "@/app/lib/documents";
import { API_ROUTES } from "@/app/lib/endpoints";

// Debe coincidir con MAX_ENTITY_FILE_BYTES del back.
export const ENTITY_MAX_BYTES = 5 * 1024 * 1024;

export function uploadEntityDocuments(companyId: string, files: File[]) {
  const body = new FormData();
  files.forEach((f) => body.append("files", f));
  return api(API_ROUTES.documents.byLenderCompany(companyId), { method: "POST", body });
}

interface Doc {
  id: string;
  originalFileName: string;
  createdAt: string;
}

// Documentos de una entidad: el lender sube/ve/elimina; el admin (readOnly) solo ve.
export default function EntityDocuments({ companyId, readOnly = false }: { companyId: string; readOnly?: boolean }) {
  const { t, lang } = useSite();
  const es = lang === "es";
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api<unknown>(API_ROUTES.documents.byLenderCompany(companyId)).then(
        (d) => setDocs(toList<Doc>(d)),
        (e) => setError(apiErrorMessage(t.apiErrors, e)),
      ),
    [companyId, t.apiErrors],
  );
  useEffect(() => {
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(apiErrorMessage(t.apiErrors, e));
    } finally {
      await load();
      setBusy(false);
    }
  };

  const link = "cursor-pointer text-xs font-bold text-ink-3 hover:text-ink";

  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] font-bold uppercase tracking-[0.4px] text-ink-3">{es ? "Documentos de la entidad" : "Entity documents"}</div>
      {error && <p className="text-xs text-crit">{error}</p>}
      {docs?.length === 0 && <p className="text-xs text-ink-3">{es ? "Sin documentos." : "No documents."}</p>}
      {!!docs?.length && (
        <ul className="divide-y divide-rule">
          {docs.map((doc) => (
            <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="min-w-0 truncate text-[13px] text-ink" title={doc.originalFileName}>{doc.originalFileName}</span>
              <span className="flex gap-3">
                <button type="button" className={link} onClick={() => openDoc(doc.id, doc.originalFileName, false)}>{es ? "Ver" : "View"}</button>
                <button type="button" className={link} onClick={() => openDoc(doc.id, doc.originalFileName, true)}>{es ? "Descargar" : "Download"}</button>
                {!readOnly && (
                  <button
                    type="button"
                    disabled={busy}
                    className={`${link} text-crit`}
                    onClick={() => confirm(es ? `¿Eliminar "${doc.originalFileName}"?` : `Delete "${doc.originalFileName}"?`) && run(() => api(API_ROUTES.documents.byId(doc.id), { method: "DELETE" }))}
                  >
                    {es ? "Eliminar" : "Delete"}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {!readOnly && (
        <FileDropzone files={[]} isEs={es} disabled={busy} maxBytes={ENTITY_MAX_BYTES} onChange={(files) => files.length && run(() => uploadEntityDocuments(companyId, files))} />
      )}
    </div>
  );
}
