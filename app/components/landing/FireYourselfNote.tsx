"use client";

/** Nota adhesiva del hero v1.2. Se queda visible al hacer scroll en la primera pantalla. */
export default function FireYourselfNote({ label, item }: { label: string; item: string }) {
  return (
    <aside className="sticky top-3 z-20 mx-auto mb-6 w-fit -rotate-2 rounded-sm border border-amber/40 bg-amber-soft px-4 py-3 text-left shadow-card">
      <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber">{label}</div>
      <div className="text-[18px] font-black leading-tight text-ink">- {item}</div>
    </aside>
  );
}
