// app/admin/AdminViewsComponents/CatalogView.tsx
"use client";

import { useState } from "react";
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
  const bill = t.uiV114.catalog;
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [drawer, setDrawer] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // Sin endpoint de catalogo todavia: la lista siempre esta vacia.
  const products: CatalogProduct[] = [];
  const shown = products.filter((p) => (category === "all" || p.category === category) && (status === "all" || p.status === status));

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
        <button type="button" onClick={() => setDrawer(true)} className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-accent-ink transition-colors hover:opacity-90">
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
        <div className="flex flex-wrap items-center gap-3 border-b border-rule p-4">
          <input
            type="text"
            placeholder={cat.filters.search}
            aria-label={cat.filters.search}
            className="w-full max-w-[300px] rounded-lg border border-rule bg-surface-2 px-4 py-2 text-[13px] text-ink outline-none transition-colors focus:border-accent focus:bg-surface"
          />
          <label className="text-[12px] font-bold text-ink-2">
            {bill.category}
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="ml-2 rounded-lg border border-rule bg-surface px-2 py-2 text-[13px] text-ink">
              <option value="all">{bill.all}</option>
              <option value="plan">{bill.plans}</option>
              <option value="fee">{bill.fees}</option>
              <option value="report">{bill.reports}</option>
            </select>
          </label>
          <label className="text-[12px] font-bold text-ink-2">
            {bill.status}
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="ml-2 rounded-lg border border-rule bg-surface px-2 py-2 text-[13px] text-ink">
              <option value="all">{bill.all}</option>
              <option value="active">{bill.active}</option>
              <option value="draft">{bill.draft}</option>
              <option value="archived">{bill.archived}</option>
            </select>
          </label>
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
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS} className="p-[48px_20px] text-center">
                    <PackageOpen size={32} aria-hidden className="mx-auto mb-3 text-ink-3 opacity-60" />
                    <div className="text-[14px] font-bold text-ink">{cat.empty.title}</div>
                    <div className="mx-auto mt-1 max-w-[520px] text-[13px] text-ink-3">{cat.empty.desc} {bill.expected}</div>
                  </td>
                </tr>
              ) : (
                shown.map((p) => (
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
      {drawer && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-ink/50">
          <form
            className="h-full w-full max-w-[420px] overflow-y-auto bg-surface p-5 shadow-card"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice(bill.saveSoon);
            }}
          >
            <h2 className="mb-4 text-[18px] font-extrabold text-ink">{bill.drawerTitle}</h2>
            {[bill.name, bill.description, bill.whoPays, bill.billing, bill.amount, bill.trigger].map((label) => (
              <label key={label} className="mb-3 block text-[12px] font-bold text-ink-2">
                {label}
                <input className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] font-normal text-ink" />
              </label>
            ))}
            <label className="mb-2 flex items-center gap-2 text-[13px] text-ink"><input type="checkbox" /> {bill.commission}</label>
            <label className="mb-3 flex items-center gap-2 text-[13px] text-ink"><input type="checkbox" /> {bill.stripe}</label>
            <label className="mb-4 block text-[12px] font-bold text-ink-2">
              {bill.status}
              <select className="mt-1 w-full rounded-lg border border-rule px-3 py-2 text-[14px] text-ink">
                <option>{bill.draft}</option>
                <option>{bill.active}</option>
                <option>{bill.archived}</option>
              </select>
            </label>
            {notice && <p className="mb-3 text-[13px] text-amber" role="status">{notice}</p>}
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-[13px] font-bold text-white">{bill.save}</button>
              <button type="button" onClick={() => setDrawer(false)} className="rounded-lg border border-rule px-4 py-2 text-[13px] font-bold text-ink">{bill.cancel}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
