"use client";

import { useSite } from "@/app/components/layout/SiteShell";

export default function VaultPanel() {
  const { t } = useSite();
  const v = t.uiV15.vault;
  return (
    <section className="mb-8 rounded-xl border border-rule bg-surface p-5">
      <h2 className="text-[18px] font-extrabold text-ink">{v.title}</h2>
      <p className="mt-1 text-[13px] text-ink-2">{v.sub}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {v.slots.map((slot) => (
          <article key={slot.id} className="rounded-lg border border-rule bg-surface-2 p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="text-[14px] font-bold text-ink">{slot.name}</div>
              {slot.optional && (
                <span className="shrink-0 rounded bg-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-3">
                  {v.optional}
                </span>
              )}
            </div>
            <div className="mt-1 text-[12px] text-ink-3">{v.empty}</div>
            <p className="mt-2 text-[12px] text-ink-2">{slot.stores}</p>
            {slot.rule && (
              <p className="mt-2 text-[12px] text-ink-2">
                <span className="font-bold text-ink-3">{v.ruleLabel}: </span>
                {slot.rule}
              </p>
            )}
          </article>
        ))}
      </div>
      {v.stale && <p className="mt-3 text-[12px] text-ink-3">{v.stale}</p>}
      <div className="mt-4 rounded-lg border border-amber bg-amber-soft p-3">
        <div className="text-[13px] font-bold text-ink">{v.pendingTitle}</div>
        <p className="mt-1 text-[13px] text-ink-2">{v.pending}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {v.todos.map((todo) => (
            <li key={todo.id} className="flex items-start gap-2 rounded-md bg-surface px-3 py-2">
              <span aria-hidden="true" className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-rule-strong bg-surface" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-bold text-ink">{todo.name}</span>
                  <span className="rounded bg-amber-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-2">
                    {todo.conditional ? v.todoConditional : v.todoMissing}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-ink-2">{todo.reason}</p>
              </div>
            </li>
          ))}
        </ul>
        {v.todosNote && <p className="mt-2 text-[12px] text-ink-3">{v.todosNote}</p>}
      </div>
      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-[13px] font-bold text-ink">{v.readiness}</span>
        <span className="text-[20px] font-black text-ink">{v.readinessEmpty}</span>
      </div>
      <p className="mt-1 text-[12px] text-ink-3">{v.readinessNote}</p>
      {v.gate && <p className="mt-1 text-[12px] text-ink-3">{v.gate}</p>}
      <div className="mt-4 text-[13px] text-ink-2">
        <div className="font-bold text-ink">{v.vom}</div>
        <div className="mt-2 font-bold text-ink">{v.plaid}</div>
        <p className="mt-1 text-[12px] text-ink-3">{v.notBuilt}</p>
      </div>
    </section>
  );
}
