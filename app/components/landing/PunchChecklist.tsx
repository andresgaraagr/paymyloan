"use client";

import { useEffect, useState } from "react";

/**
 * Lista 👊 del handoff v1.2. Sin video (NB-33) se revela en el tiempo;
 * con movimiento reducido, todas las líneas quedan visibles de una vez.
 */
export default function PunchChecklist({ items, pendingNote }: { items: string[]; pendingNote: string }) {
  const [shown, setShown] = useState(items.length);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    setShown(1);
    const id = window.setInterval(() => {
      setShown((n) => (n >= items.length ? n : n + 1));
    }, 700);
    return () => window.clearInterval(id);
  }, [items.length]);

  return (
    <div>
      <ul className="mx-auto flex max-w-[640px] flex-col gap-2 text-left">
        {items.slice(0, shown).map((line) => (
          <li key={line} className="flex gap-2 text-[16px] font-semibold leading-snug text-ink">
            <span aria-hidden>👊</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
      {pendingNote && <p className="mx-auto mt-4 max-w-[640px] text-[12px] text-ink-3">{pendingNote}</p>}
    </div>
  );
}
