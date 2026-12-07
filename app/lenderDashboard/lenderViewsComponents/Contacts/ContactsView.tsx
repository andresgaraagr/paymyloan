'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Search, Mail, Phone, Building, MessageSquare, Loader2, ChevronDown } from 'lucide-react';
import { useSite } from '@/app/components/layout/SiteShell';
import { apiFetch, toList } from '@/app/lib/apiFetch';
import { API_ROUTES } from '@/app/lib/endpoints';
import { apiErrorText } from "@/app/lib/liveCopy";

export type ContactCategory = 'ALL' | 'BORROWER' | 'TITLE' | 'INSURANCE' | 'BOOKKEEPER' | 'VENDOR';

interface Contact {
  id: string;
  name: string;
  company?: string;
  category: ContactCategory;
  email: string;
  phone: string;
  associatedDeals?: number;
  canMessage?: boolean;
}

export default function ContactsView() {
  const { lang, t } = useSite();
  const isEs = lang === 'es';
  // Textos de la tabla v1.13 (Contact · Role · Note · Action)
  const ct = t.dashboardLender.contactsTable;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ContactCategory>('ALL');

  const categories: { label: string; value: ContactCategory }[] = [
    { label: isEs ? 'Todos' : 'All Contacts', value: 'ALL' },
    { label: isEs ? 'Prestatarios' : 'Borrowers', value: 'BORROWER' },
    { label: isEs ? 'Titulo y Fideicomiso' : 'Title & Escrow', value: 'TITLE' },
    { label: isEs ? 'Seguros' : 'Insurance', value: 'INSURANCE' },
    { label: isEs ? 'Contadores' : 'Bookkeepers', value: 'BOOKKEEPER' },
    { label: isEs ? 'Proveedores' : 'Vendors', value: 'VENDOR' },
  ];

  // Obtenemos los borrowers reales conectados a la compania del lender[cite: 2]
  useEffect(() => {
    async function fetchContacts() {
      try {
        const [borrowersRes, contractsRes, reqsRes, threadsRes] = await Promise.all([
          apiFetch(API_ROUTES.lenders.meBorrowers),
          apiFetch(API_ROUTES.contracts.base),
          apiFetch(API_ROUTES.marketplace.loanRequests),
          apiFetch(API_ROUTES.lenders.meMessageThreads)
        ]);

        if (!borrowersRes.ok) {
           throw new Error("Error al cargar contactos");
        }
        
        const borrowersJson = await borrowersRes.json();
        const borrowersList = toList<any>(borrowersJson.data);
        const borrowersMap = new Map();

        // Mapeamos el modelo del backend a la interfaz de la tabla[cite: 2]
        borrowersList.forEach((b: any) => {
           borrowersMap.set(b.id, {
             id: b.id,
             name: b.user?.name || (isEs ? "Sin nombre" : "Unnamed"),
             company: b.entityName || undefined,
             category: 'BORROWER',
             email: b.user?.email || "",
             phone: b.user?.phone || "",
             associatedDeals: 0,
             canMessage: false
           });
        });

        if (contractsRes.ok) {
          const contractsJson = await contractsRes.json();
          if (contractsJson.success && contractsJson.data?.items) {
            contractsJson.data.items.forEach((contract: any) => {
              contract.borrowers?.forEach((cb: any) => {
                const borrowerId = cb.borrowerProfileId;
                if (borrowerId && borrowersMap.has(borrowerId)) {
                  const existing = borrowersMap.get(borrowerId);
                  existing.associatedDeals += 1;
                  if (contract.status !== "DRAFT") existing.canMessage = true;
                  borrowersMap.set(borrowerId, existing);
                }
              });
            });
          }
        }

        if (reqsRes.ok) {
          const reqsJson = await reqsRes.json();
          if (reqsJson.success && reqsJson.data?.items) {
            reqsJson.data.items.forEach((req: any) => {
               if (req.quotes) {
                 req.quotes.forEach((quote: any) => {
                   if (quote.status === "SUBMITTED" || quote.status === "SELECTED") {
                     const borrowerId = req.borrowerProfileId;
                     if (borrowerId && borrowersMap.has(borrowerId)) {
                       const existing = borrowersMap.get(borrowerId);
                       existing.canMessage = true;
                       borrowersMap.set(borrowerId, existing);
                     }
                   }
                 });
               }
            });
          }
        }

        if (threadsRes.ok) {
          const threadsJson = await threadsRes.json();
          if (threadsJson.success && threadsJson.data) {
            threadsJson.data.forEach((thread: any) => {
              const borrowerId = thread.borrowerProfile?.id || thread.lastMessage?.borrowerProfileId;
              if (borrowerId && borrowersMap.has(borrowerId)) {
                const existing = borrowersMap.get(borrowerId);
                existing.canMessage = true;
                borrowersMap.set(borrowerId, existing);
              }
            });
          }
        }

        setContacts(Array.from(borrowersMap.values()));
      } catch (err) {
        setError(apiErrorText(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchContacts();
  }, [isEs]);

  const getCategoryBadge = (category: ContactCategory) => {
    switch (category) {
      case 'BORROWER':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#f0efff] text-[#635bff] border border-[#d6d3ff]">
            {ct.roles.BORROWER}
          </span>
        );
      case 'TITLE':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#e6fcf5] text-[#0ca678] border border-[#b2f2bb]">
            {ct.roles.TITLE}
          </span>
        );
      case 'INSURANCE':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#e7f5ff] text-[#1c7ed6] border border-[#a5d8ff]">
            {ct.roles.INSURANCE}
          </span>
        );
      case 'BOOKKEEPER':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#fff8e1] text-[#b45309] border border-[#fcd34d]">
            {ct.roles.BOOKKEEPER}
          </span>
        );
      case 'VENDOR':
        return (
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#f1f3f5] text-[#495057] border border-[#dee2e6]">
            {ct.roles.VENDOR}
          </span>
        );
      default:
        return null;
    }
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm);

      const matchesCat = selectedCategory === 'ALL' || c.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [contacts, searchTerm, selectedCategory]);

  const stateMessage = isLoading ? (
    <>
      <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin" />
      {ct.loading}
    </>
  ) : error ? (
    error
  ) : (
    ct.empty
  );

  const contactCell = (contact: Contact) => (
    <>
      <div className="break-words font-semibold text-[#0a2540]">{contact.name}</div>
      {contact.company && (
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#425466]">
          <Building className="h-3.5 w-3.5 shrink-0 text-[#aab7c4]" />
          <span className="break-words">{contact.company}</span>
        </div>
      )}
    </>
  );

  // Nota: la API actual no tiene notas por contacto. Se muestra el numero de tratos asociados
  // (el dato que antes iba en la columna "Deals"); si es 0, "—".
  const noteCell = (contact: Contact) => {
    const n = contact.associatedDeals ?? 0;
    if (n <= 0) return ct.noData;
    return n === 1 ? ct.noteOneDeal : ct.noteDeals.replace("{n}", String(n));
  };

  // Accion: mensaje (si esta permitido) + desplegable con correo y telefono.
  const actionCell = (contact: Contact) => (
    <div className="flex flex-col items-end gap-2">
      {contact.canMessage ? (
        <Link
          href={`/lenderDashboard/messages?borrowerId=${contact.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-[600] text-[#635bff] no-underline transition-colors hover:bg-[#f0efff]"
        >
          <MessageSquare className="h-4 w-4" aria-hidden />
          {ct.messageAction}
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] font-[600] text-[#aab7c4] opacity-60"
          title={ct.msgNotAllowed}
        >
          <MessageSquare className="h-4 w-4" aria-hidden />
          {ct.messageAction}
        </span>
      )}
      <details className="group relative text-left">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-lg border border-[#e6ebf1] px-2 py-1.5 text-[12px] font-[600] text-[#425466] hover:bg-[#f6f9fc] [&::-webkit-details-marker]:hidden">
          {ct.contactInfo}
          <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-2 min-w-[200px] max-w-full space-y-1.5 rounded-lg border border-[#e6ebf1] bg-[#fafbfd] p-3 text-left text-[12px] text-[#425466]">
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#aab7c4]" aria-hidden />
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="break-all text-[#425466] no-underline hover:text-[#635bff]">{contact.email}</a>
            ) : (
              <span className="text-[#aab7c4]">{ct.noEmail}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#aab7c4]" aria-hidden />
            {contact.phone ? (
              <a href={`tel:${contact.phone}`} className="text-[#425466] no-underline hover:text-[#635bff]">{contact.phone}</a>
            ) : (
              <span className="text-[#aab7c4]">{ct.noPhone}</span>
            )}
          </div>
        </div>
      </details>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Encabezado */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0a2540] tracking-tight">
            {isEs ? "Contactos y Directorio" : "Contacts & Directory"}
          </h1>
          <p className="text-sm text-[#425466] mt-1">
            {isEs
              ? "Gestiona tu red de companias de titulo, agentes de seguros, prestatarios, contadores y proveedores."
              : "Manage your network of Title companies, Insurance agents, Borrowers, Bookkeepers, and Vendors."}
          </p>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-[#e6ebf1] shadow-xs">
        {/* Pestañas de categoría */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-[#f0efff] text-[#635bff] font-semibold border border-[#d6d3ff]'
                    : 'text-[#425466] hover:bg-[#f6f9fc] hover:text-[#0a2540] border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Buscador */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[#aab7c4] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={isEs ? "Buscar contactos..." : "Search contacts..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-[#e6ebf1] rounded-lg text-[#0a2540] placeholder-[#aab7c4] focus:outline-none focus:ring-2 focus:ring-[#635bff]/20 focus:border-[#635bff]"
          />
        </div>
      </div>

      {/* Contactos: tabla de 4 columnas (mockup v1.13: Contact · Role · Note · Action) desde md;
          tarjetas apiladas bajo md. Correo y telefono ya no son columnas: quedan dentro de
          "Ver datos de contacto" (elemento <details>, funciona con teclado y en tactil). */}
      <div className="hidden overflow-hidden rounded-xl border border-[#e6ebf1] bg-white shadow-xs md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[18%]" />
            <col className="w-[24%]" />
            <col className="w-[28%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-[#e6ebf1] bg-[#fafbfd] text-[11px] font-bold uppercase tracking-wider text-[#aab7c4]">
              <th className="px-4 py-3.5">{ct.table.contact}</th>
              <th className="px-4 py-3.5">{ct.table.role}</th>
              <th className="px-4 py-3.5">{ct.table.note}</th>
              <th className="px-4 py-3.5 text-right">{ct.table.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f3f7] text-sm">
            {isLoading || error || filteredContacts.length === 0 ? (
              <tr>
                <td colSpan={4} className={`py-12 text-center ${error ? "text-red-500" : "text-[#aab7c4]"}`}>
                  {stateMessage}
                </td>
              </tr>
            ) : filteredContacts.map((contact) => (
              <tr key={contact.id} className="align-top transition-colors hover:bg-[#f8fafc]">
                <td className="px-4 py-4">{contactCell(contact)}</td>
                <td className="px-4 py-4">{getCategoryBadge(contact.category)}</td>
                <td className="px-4 py-4 text-[#425466]">{noteCell(contact)}</td>
                <td className="px-4 py-4 text-right">{actionCell(contact)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tarjetas (bajo md) */}
      <div className="space-y-3 md:hidden">
        {isLoading || error || filteredContacts.length === 0 ? (
          <div className={`rounded-xl border border-[#e6ebf1] bg-white p-[40px_16px] text-center text-sm ${error ? "text-red-500" : "text-[#aab7c4]"}`}>
            {stateMessage}
          </div>
        ) : filteredContacts.map((contact) => (
          <div key={contact.id} className="rounded-xl border border-[#e6ebf1] bg-white p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">{contactCell(contact)}</div>
              <div className="shrink-0">{getCategoryBadge(contact.category)}</div>
            </div>
            <div className="mt-3 text-[12px]">
              <span className="text-[#aab7c4]">{ct.table.note}: </span>
              <span className="text-[#425466]">{noteCell(contact)}</span>
            </div>
            <div className="mt-3 flex justify-end border-t border-[#f0f3f7] pt-3">{actionCell(contact)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
