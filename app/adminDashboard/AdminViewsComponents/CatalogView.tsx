// app/admin/AdminViewsComponents/CatalogView.tsx
"use client";

import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { useSite } from "@/app/components/layout/SiteShell";

/**
 * Cascaron del catalogo del admin (handoff v1.14):
 * - 2 pestanas: "All products" (activa) y "Promo codes" (enlace a /adminDashboard/promo-codes).
 * - Columnas: Name, Category, Pricing, Affiliate commission (si/no), Status, Created.
 * - No hay endpoint de catalogo en la API, asi que se muestra un estado vacio (sin productos inventados).
 */
type CatalogProduct = {
  id: string;
  name: string;
  category: string;
  pricing: string;
  earnsAffiliateCommission: boolean;
  status: string;
  created: string;
};

const COLUMNS = 6;

export function CatalogView() {
  const { t } = useSite();
  const cat = t.catalog;
  // Sin endpoint de catalogo todavia: la lista siempre esta vacia.
  const products: CatalogProduct[] = [];

  return (
    <div className="animate-in fade-in duration-300">
      {/* Encabezado */}
      <div className="mb-[24px] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold text-ink">
            {cat.title}
          </h1>
          <p className="mt-[2px] text-[13px] text-ink-3">
            {t.dashboardAdmin.views.catalog.subtitle}
          </p>
        </div>
        <button className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-accent-ink transition-colors hover:opacity-90">
          + {cat.createBtn}
        </button>
      </div>

      {/* Pestanas: All products | Promo codes (enlace al placeholder existente) */}
      <div className="mb-[20px] flex flex-wrap gap-[8px] border-b border-rule pb-[12px]">
        <span
          aria-current="page"
          className="whitespace-nowrap rounded-lg bg-accent/10 px-[14px] py-[6px] text-[13px] font-bold text-accent"
        >
          {cat.tabs.allProducts}
        </span>
        <Link
          href="/adminDashboard/promo-codes"
          className="whitespace-nowrap rounded-lg bg-transparent px-[14px] py-[6px] text-[13px] font-bold text-ink-3 no-underline transition-colors hover:bg-surface-2 hover:text-ink"
        >
          {cat.tabs.promoCodes}
        </Link>
      </div>

      {/* Contenedor de la tabla */}
      <div className="overflow-hidden rounded-[10px] border border-rule bg-surface shadow-sm">
        {/* Barra de busqueda */}
        <div className="flex items-center border-b border-rule p-4">
          <input
            type="text"
            placeholder={cat.filters.search}
            aria-label={cat.filters.search}
            className="w-full max-w-[300px] rounded-lg border border-rule bg-surface-2 px-4 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent focus:bg-surface"
          />
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="bg-surface-2">
              <tr>
                {[cat.table.name, cat.table.category, cat.table.pricing, cat.table.affiliateCommission, cat.table.status, cat.table.created].map((h) => (
                  <th key={h} className="whitespace-nowrap p-[12px_20px] text-[10px] font-bold uppercase tracking-[0.5px] text-ink-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS} className="p-[48px_20px] text-center">
                    <PackageOpen size={32} aria-hidden className="mx-auto mb-3 text-ink-3 opacity-60" />
                    <div className="text-[14px] font-bold text-ink">{cat.empty.title}</div>
                    <div className="mx-auto mt-1 max-w-[420px] text-[13px] text-ink-3">{cat.empty.desc}</div>
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-t border-rule">
                    <td className="p-[12px_20px] text-[13px] font-bold text-ink">{p.name}</td>
                    <td className="p-[12px_20px] text-[13px] text-ink-2">{p.category}</td>
                    <td className="p-[12px_20px] text-[13px] text-ink-2">{p.pricing}</td>
                    <td className="p-[12px_20px]">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.earnsAffiliateCommission ? "bg-accent/10 text-accent" : "bg-surface-2 text-ink-3"}`}>
                        {p.earnsAffiliateCommission ? cat.yes : cat.no}
                      </span>
                    </td>
                    <td className="p-[12px_20px] text-[13px] text-ink-2">{p.status}</td>
                    <td className="p-[12px_20px] text-[13px] text-ink-2">{p.created}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
