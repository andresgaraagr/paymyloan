"use client";

import { apiFetch } from "@/app/lib/apiFetch";
import { useState, useEffect, useCallback } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { API_ROUTES } from "@/app/lib/endpoints";
import EntityCreation from "./EntityCreation";
import EntityDetailModal, { EntityBadge, RejectionReason, type EntityWithVerification } from "./EntityDetailModal";
import type { LenderCompany } from "@/app/types/api";
import { apiErrorFromBody } from "@/app/lib/apiErrors";
import { apiErrorText } from "@/app/lib/liveCopy";

export default function EntitiesView() {
  const { t, lang } = useSite();
  const isEs = lang === "es";
  const title = (t.dashboardLender.mimic as any).sidebar?.entities || "Entities";

  const [companies, setCompanies] = useState<EntityWithVerification[]>([]);
  const [selected, setSelected] = useState<EntityWithVerification | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extraemos fetchEntities para poder llamarlo desde el componente de creacion
  const fetchEntities = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch(API_ROUTES.lenders.me);
      
      const json = await res.json();
      
      if (json.success) {
        // ponytail: una peticion por entidad; si llegan a ser muchas, incluir el estado en GET /lenders/me
        const list: LenderCompany[] = json.data.lenderCompanies || [];
        setCompanies(await Promise.all(list.map(async (c) => {
          const v = await apiFetch(API_ROUTES.lenders.meCompanyVerification(c.id)).then((r) => r.json()).catch(() => null);
          return {
            ...c,
            verificationStatus: v?.success ? v.data?.status ?? "NONE" : undefined,
            rejectionReason: v?.data?.rejectionReason,
          };
        })));
        setError(null);
      } else {
        throw apiErrorFromBody(json, res.status);
      }
    } catch (err) {
      setError(apiErrorText(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntities();
  }, [fetchEntities]);

  return (
    <div className="animate-in fade-in duration-300 max-w-[800px]">
      <div className="mb-[16px] text-[20px] font-[800] tracking-[-0.3px] text-ink">
        {title}
      </div>
      <p className="mb-4 text-[13px] text-ink-3">{t.uiV13.entitiesNote}</p>

      {/* Componente para crear nuevas entidades */}
      <EntityCreation onSuccess={fetchEntities} />

      <div className="flex flex-col gap-[14px]">
        {isLoading ? (
          <div className="rounded-[10px] border border-rule bg-surface p-[40px] text-center text-ink-3">
            {t.dashboardLender.loading || "Cargando..."}
          </div>
        ) : error ? (
          <div className="rounded-[10px] border border-red-200 bg-red-50 p-[40px] text-center text-red-600">
            {error}
          </div>
        ) : companies.length === 0 ? (
          <div className="rounded-[10px] border border-rule bg-surface p-[40px] text-center text-ink-3">
            {isEs ? "No hay entidades registradas." : "No entities registered."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px]">
            {companies.map(company => (
              <div key={company.id} role="button" tabIndex={0} onClick={() => setSelected(company)} onKeyDown={(e) => e.key === "Enter" && setSelected(company)} className="cursor-pointer rounded-[10px] border border-rule bg-surface p-[20px] shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-[12px] flex items-start justify-between">
                  <div>
                    <div className="text-[15px] font-[700] text-ink">{company.companyName}</div>
                    <div className="mt-[2px] text-[12px] text-ink-3">
                      EIN: {company.ein || "N/D"}
                    </div>
                  </div>
                  <EntityBadge company={company} isEs={isEs} />
                </div>

                <div className="mb-[12px] empty:hidden">
                  <RejectionReason company={company} isEs={isEs} />
                </div>
                
                <div className="grid grid-cols-2 gap-[10px] border-t border-rule pt-[12px]">
                  <div>
                    <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">
                      {isEs ? "Ubicación" : "Location"}
                    </div>
                    <div className="mt-[2px] text-[13px] font-[600] text-ink-2">
                      {company.city && company.state ? `${company.city}, ${company.state}` : (isEs ? "No especificada" : "Unspecified")}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-[700] uppercase tracking-[0.4px] text-ink-3">
                      {isEs ? "Disponibilidad" : "Availability"}
                    </div>
                    <div className="mt-[2px] text-[13px] font-[600] text-ink-2">
                      {company.isOpenToDeals 
                        ? (isEs ? "Abierta a tratos" : "Open to deals") 
                        : (isEs ? "Cerrada a tratos" : "Not taking deals")}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <EntityDetailModal company={selected} onClose={() => setSelected(null)} onSaved={fetchEntities} />
      )}
    </div>
  );
}
