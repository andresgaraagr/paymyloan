"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { UploadCloud, FileText, Download, Eye, CheckCircle2, RefreshCw, Trash2, Send } from "lucide-react";
import { useSite } from "@/app/components/layout/SiteShell";
import { ALLOWED_TYPES, MAX_BYTES } from "@/app/components/ui/FileDropzone";
import { api, toList } from "@/app/lib/apiFetch";
import { openDoc } from "@/app/lib/documents";
import { API_ROUTES } from "@/app/lib/endpoints";

interface DocumentItem {
  id: string;
  originalFileName: string;
  uploadedByUserId: string;
  createdAt: string;
  updatedAt: string;
  category: string | null;
  requiresSignature: boolean;
  signedAt: string | null;
}

// Documentos fijos del contrato; deben coincidir con CONTRACT_SLOTS del back.
const SLOTS = [
  { category: "COMMITMENT_LETTER", es: "Carta compromiso", en: "Commitment Letter" },
  { category: "PROMISSORY_NOTE", es: "Pagaré", en: "Promissory Note" },
  { category: "PROPERTY_INSURANCE", es: "Seguro de la propiedad", en: "Property Insurance" },
];

// onSigned: categorías ya confirmadas (pasar un setter de estado, debe ser estable).
// canConfirm: vistas del lender y del admin; el back vuelve a validarlo. El admin no manda a firmar (canSend).
// letterLocked: contrato activo, la carta compromiso ya no se reemplaza ni se elimina.
// letterHref: vista de la carta compromiso ya generada; esa casilla se firma, no se sube.
// loanRequestId: si viene, se listan también los documentos subidos al solicitar el préstamo.
export default function DocumentVault({ contractId, loanRequestId, canConfirm = false, canSend = true, letterLocked = false, letterHref, onSigned }: { contractId: string; loanRequestId?: string; canConfirm?: boolean; canSend?: boolean; letterLocked?: boolean; letterHref?: string; onSigned?: (categories: string[]) => void }) {
  const { t, lang } = useSite();
  const dv = t.documentVault;
  const es = lang === "es";
  const url = API_ROUTES.documents.byContract(contractId);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [requestDocs, setRequestDocs] = useState<DocumentItem[]>([]);
  const [meId, setMeId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (loanRequestId) api<unknown>(API_ROUTES.documents.byLoanRequest(loanRequestId)).then((d) => setRequestDocs(toList<DocumentItem>(d)), () => {});
    return api<unknown>(url).then((d) => {
      const list = toList<DocumentItem>(d);
      setDocuments(list);
      onSigned?.(list.flatMap((doc) => (doc.category && doc.signedAt ? [doc.category] : [])));
    }, (e) => setError(e.message));
  }, [url, loanRequestId, onSigned]);
  useEffect(() => {
    load();
    api<{ user?: { id: string } }>(API_ROUTES.auth.me).then((me) => setMeId(me?.user?.id ?? ""), () => {});
  }, [load]);

  // Toda acción recarga la lista, también si falla (la otra parte pudo cambiarla).
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      await load();
      setBusy(false);
    }
  };

  const form = (list: File[]) => {
    const fd = new FormData();
    list.forEach((f) => fd.append("files", f));
    return fd;
  };

  // Sin documento: sube a la casilla; con documento: reemplaza ese archivo.
  const send = (file: File | undefined, category: string | undefined, doc?: DocumentItem) => {
    if (!file) return;
    if (file.size > MAX_BYTES) return setError(es ? "El archivo supera 10 MB" : "File is over 10 MB");
    const body = form([file]);
    if (!doc && category) body.append("category", category);
    run(() => api(doc ? API_ROUTES.documents.content(doc.id) : url, { method: doc ? "PUT" : "POST", body }));
  };

  const confirmSigned = (doc: DocumentItem) => {
    const question = doc.requiresSignature
      ? es ? `¿Confirmar que "${doc.originalFileName}" ya está firmado?` : `Confirm "${doc.originalFileName}" is signed?`
      : es ? `¿Autorizar "${doc.originalFileName}"?` : `Authorize "${doc.originalFileName}"?`;
    if (!confirm(`${question} ${es ? "No se podrá reemplazar ni eliminar." : "It can no longer be replaced or deleted."} ${es ? "Con los tres documentos firmados el contrato queda activo." : "Once all three documents are signed the contract becomes active."}`)) return;
    run(() => api(API_ROUTES.documents.confirmSignature(doc.id), { method: "POST", body: JSON.stringify({ updatedAt: doc.updatedAt }) }));
  };

  const remove = (doc: DocumentItem) => {
    if (!confirm(es ? `¿Eliminar "${doc.originalFileName}"?` : `Delete "${doc.originalFileName}"?`)) return;
    run(() => api(API_ROUTES.documents.byId(doc.id), { method: "DELETE" }));
  };

  // Casillas fijas; los demás documentos (de la solicitud y subidos desde Documentos) van en su propia sección.
  const rows: { key: string; label: string; category?: string; doc?: DocumentItem }[] = SLOTS.map((slot) => ({
    key: slot.category, label: es ? slot.es : slot.en, category: slot.category, doc: documents.find((d) => d.category === slot.category),
  }));
  const others = [...requestDocs, ...documents.filter((d) => !d.category)];
  const badge = "inline-flex items-center gap-1 rounded-[4px] border px-2 py-1 text-[11px] font-bold";
  const action = "inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-ink-3 hover:text-ink";

  return (
    <section className="mb-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end mb-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-ink-3">{dv.title}</h2>
          <p className="text-xs text-ink-2 mt-1">{dv.subtitle}</p>
        </div>
      </div>

      {error && <p className="mb-3 text-sm text-crit">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-rule bg-surface shadow-sm">
        <table className="w-full min-w-[700px] border-collapse text-left text-[14px]">
          <thead className="border-b border-rule bg-surface-2">
            <tr>
              <th className="px-5 py-4 font-bold text-ink-3">{dv.table.name}</th>
              <th className="px-5 py-4 font-bold text-ink-3">{dv.table.date}</th>
              <th className="px-5 py-4 font-bold text-ink-3">{dv.table.status}</th>
              <th className="px-5 py-4 font-bold text-ink-3">{dv.table.action}</th>
            </tr>
          </thead>
          <tbody className="text-ink-2 divide-y divide-rule">
            {rows.map(({ key, label, category, doc }) => {
              const mine = doc?.uploadedByUserId === meId;
              const frozen = letterLocked && category === "COMMITMENT_LETTER";
              const generated = category === "COMMITMENT_LETTER" && !doc ? letterHref : undefined;
              const picker = (text: string, icon: React.ReactNode) => (
                <label className={action}>
                  {icon}
                  {text}
                  <input
                    type="file"
                    className="sr-only"
                    accept={ALLOWED_TYPES.join(",")}
                    disabled={busy}
                    onChange={(e) => {
                      send(e.target.files?.[0], category, doc);
                      e.target.value = "";
                    }}
                  />
                </label>
              );
              return (
                <tr key={key} className="hover:bg-surface-2 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-ink-3" />
                      <div>
                        <div className="font-medium text-ink">{label}</div>
                        <div className="text-xs text-ink-3">{doc ? doc.originalFileName : generated ? (es ? "Generada en la plataforma" : "Generated on the platform") : es ? "No hay archivo" : "No file"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm">{doc ? new Date(doc.updatedAt).toLocaleDateString(es ? "es-MX" : "en-US") : "—"}</td>
                  <td className="px-5 py-4">
                    {generated ? (
                      <span className={`${badge} border-amber/30 bg-amber-soft text-amber`}>{es ? "Pendiente de firma de ambas partes" : "Pending both signatures"}</span>
                    ) : !doc ? (
                      <span className={`${badge} border-rule text-ink-3`}>{es ? "Sin archivo" : "No file"}</span>
                    ) : doc.signedAt ? (
                      <span className={`${badge} border-green-200 bg-green-50 text-green-700 dark:border-green-900/40 dark:bg-green-900/10 dark:text-green-400`}>
                        <CheckCircle2 className="h-3 w-3" /> {doc.requiresSignature ? dv.status.signed : es ? "Autorizado" : "Authorized"}
                      </span>
                    ) : doc.requiresSignature ? (
                      <span className={`${badge} border-amber/30 bg-amber-soft text-amber`}>{dv.status.pending}</span>
                    ) : (
                      <span className={`${badge} border-rule-strong bg-surface-2 text-ink-3`}>{dv.status.file}</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-3">
                      {generated ? (
                        <>
                          <Link href={generated} className={action}>
                            <Eye className="h-4 w-4" /> {es ? "Ver" : "View"}
                          </Link>
                          {canConfirm && (
                            <>
                              {/* Pendiente: firma por GHL (enlace por correo + webhook al firmar). */}
                              {canSend && (
                                <button disabled className="inline-flex cursor-not-allowed items-center gap-1 text-xs font-bold text-ink-3 opacity-50" title={es ? "Próximamente" : "Coming soon"}>
                                <Send className="h-4 w-4" /> {es ? "Mandar a firmar" : "Send to sign"}
                              </button>
                              )}
                              {/* Temporal: sin esto no se puede activar el contrato. Quitar cuando exista la firma por GHL. */}
                              {picker(es ? "Subir firmado" : "Upload signed", <UploadCloud className="h-4 w-4" />)}
                            </>
                          )}
                        </>
                      ) : !doc ? (
                        picker(dv.uploadBtn, <UploadCloud className="h-4 w-4" />)
                      ) : (
                        <>
                          <button className={action} onClick={() => openDoc(doc.id, doc.originalFileName, false)}>
                            <Eye className="h-4 w-4" /> {es ? "Ver" : "View"}
                          </button>
                          <button className={action} onClick={() => openDoc(doc.id, doc.originalFileName, true)}>
                            <Download className="h-4 w-4" /> {dv.actions.download}
                          </button>
                          {!doc.signedAt && (
                            <>
                              {!frozen && (mine || doc.requiresSignature) &&
                                picker(doc.requiresSignature ? (es ? "Subir firmado" : "Upload signed") : es ? "Reemplazar" : "Replace", <RefreshCw className="h-4 w-4" />)}
                              {canConfirm && (
                                <button className={`${action} text-accent`} disabled={busy} onClick={() => confirmSigned(doc)}>
                                  <CheckCircle2 className="h-4 w-4" /> {doc.requiresSignature ? (es ? "Confirmar firmado" : "Confirm signed") : es ? "Autorizar" : "Authorize"}
                                </button>
                              )}
                              {mine && !frozen && (
                                <button className={`${action} text-crit`} disabled={busy} onClick={() => remove(doc)}>
                                  <Trash2 className="h-4 w-4" /> {es ? "Eliminar" : "Delete"}
                                </button>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl border border-rule bg-surface p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-ink">{es ? "Otros documentos" : "Other documents"}</h3>
          <label className={`${action} text-accent`}>
            <UploadCloud className="h-4 w-4" /> {es ? "Subir documento" : "Upload document"}
            <input
              type="file"
              className="sr-only"
              accept={ALLOWED_TYPES.join(",")}
              disabled={busy}
              onChange={(e) => {
                send(e.target.files?.[0], undefined);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {others.length === 0 ? (
          <p className="text-xs text-ink-3">{es ? "Sin documentos adicionales." : "No additional documents."}</p>
        ) : (
          <div className="divide-y divide-rule">
            {others.map((doc) => (
              <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-ink-3" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{doc.originalFileName}</div>
                    <div className="text-xs text-ink-3">
                      {new Date(doc.createdAt).toLocaleDateString(es ? "es-MX" : "en-US")} ·{" "}
                      {requestDocs.some((r) => r.id === doc.id) ? (es ? "De la solicitud" : "From the request") : es ? "Del contrato" : "From the contract"}
                      {doc.uploadedByUserId === meId ? (es ? " · Subido por ti" : " · Uploaded by you") : ""}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className={action} onClick={() => openDoc(doc.id, doc.originalFileName, false)}>
                    <Eye className="h-4 w-4" /> {es ? "Ver" : "View"}
                  </button>
                  <button className={action} onClick={() => openDoc(doc.id, doc.originalFileName, true)}>
                    <Download className="h-4 w-4" /> {dv.actions.download}
                  </button>
                  {doc.uploadedByUserId === meId && !doc.signedAt && (
                    <button className={`${action} text-crit`} disabled={busy} onClick={() => remove(doc)}>
                      <Trash2 className="h-4 w-4" /> {es ? "Eliminar" : "Delete"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
