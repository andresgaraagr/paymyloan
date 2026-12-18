"use client";

import { useRef, useState } from "react";
import { useSite } from "@/app/components/layout/SiteShell";

type LocalFile = { id: string; name: string; progress: number };

type TrackRow = {
  id: string;
  property: string;
  dates: string;
  role: string;
  deal: string;
  onTitle: boolean;
  proofs: LocalFile[];
};

function readLocal(file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    reader.onload = () => {
      onProgress(100);
      resolve();
    };
    reader.onerror = () => {
      onProgress(100);
      resolve();
    };
    reader.readAsArrayBuffer(file);
  });
}

function VaultDrop({
  files,
  onFiles,
  copy,
}: {
  files: LocalFile[];
  onFiles: (files: LocalFile[]) => void;
  copy: { drop: string; button: string; anyType: string; remove: string; reading: string; loaded: string };
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const filesRef = useRef(files);
  filesRef.current = files;

  const add = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      progress: 0,
      file,
    }));
    let next = [...filesRef.current, ...incoming.map(({ file: _file, ...rest }) => rest)];
    filesRef.current = next;
    onFiles(next);
    for (const item of incoming) {
      await readLocal(item.file, (pct) => {
        next = filesRef.current.map((f) => (f.id === item.id ? { ...f, progress: pct } : f));
        filesRef.current = next;
        onFiles(next);
      });
    }
  };

  return (
    <div className="mt-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void add(e.dataTransfer.files);
        }}
        className={`rounded-lg border border-dashed px-3 py-4 text-center ${over ? "border-accent bg-accent-soft" : "border-rule-strong bg-surface"}`}
      >
        <p className="text-[12px] text-ink-2">{copy.drop}</p>
        <p className="mt-1 text-[11px] text-ink-3">{copy.anyType}</p>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="mt-2 rounded-md bg-accent px-3 py-1.5 text-[12px] font-bold text-accent-ink cursor-pointer"
        >
          {copy.button}
        </button>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            void add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {files.length > 0 && (
        <ul className="mt-2 flex flex-col gap-2">
          {files.map((file) => (
            <li key={file.id} className="rounded-md border border-rule bg-surface px-2 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[12px] font-semibold text-ink">{file.name}</span>
                <button
                  type="button"
                  onClick={() => onFiles(files.filter((f) => f.id !== file.id))}
                  className="shrink-0 text-[11px] font-bold text-ink-3 cursor-pointer"
                >
                  {copy.remove}
                </button>
              </div>
              <div className="mt-1 h-[4px] w-full overflow-hidden rounded bg-rule" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={file.progress} aria-label={file.name}>
                <div className="h-full bg-accent transition-all" style={{ width: `${file.progress}%` }} />
              </div>
              <div className="mt-1 text-[11px] text-ink-3">
                {file.progress < 100 ? `${copy.reading} ${file.progress}%` : copy.loaded}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


type SlotStatus = "missing" | "valid" | "expiring" | "expired" | "incomplete" | "soon";

// "Por vencer": la spec pide avisar cuando un espacio está por vencer, pero no fija cuántos días antes. Se usa 30 días.
const EXPIRING_SOON_DAYS = 30;
// Estados de cuenta: vencen 30 días después de la fecha de corte. Pedido de Gara; en la spec sigue como propuesta.
const STATEMENT_STALE_DAYS = 30;

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function daysUntil(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

function datedStatus(hasFile: boolean, date: string, staleAfterDays: number): SlotStatus {
  if (!hasFile) return "missing";
  if (!date) return "incomplete";
  const expires = addDays(parseDay(date), staleAfterDays);
  const left = daysUntil(startOfToday(), expires);
  if (left < 0) return "expired";
  if (left <= EXPIRING_SOON_DAYS) return "expiring";
  return "valid";
}

function fileStatus(hasFile: boolean): SlotStatus {
  return hasFile ? "valid" : "missing";
}

export default function VaultPanel() {
  const { t } = useSite();
  const v = t.uiV15.vault;
  const [filesBySlot, setFilesBySlot] = useState<Record<string, LocalFile[]>>({});
  const [dates, setDates] = useState<Record<string, string>>({});
  const [agent, setAgent] = useState({ name: "", phone: "", email: "" });
  const [rows, setRows] = useState<TrackRow[]>([]);
  const [noPriorExits, setNoPriorExits] = useState(false);
  const [openTip, setOpenTip] = useState<string | null>(null);

  const setSlotFiles = (id: string, files: LocalFile[]) => {
    setFilesBySlot((prev) => ({ ...prev, [id]: files }));
  };

  const field = "mt-1 w-full rounded-md border border-rule bg-surface px-2 py-1.5 text-[13px] text-ink";

  const statusOf = (id: string): SlotStatus => {
    const files = filesBySlot[id] ?? [];
    if (id === "id") return datedStatus(files.length > 0, dates.id ?? "", 0);
    if (id === "insurance") return datedStatus(files.length > 0, dates.insurance ?? "", 0);
    if (id === "liquidity") {
    // La vigencia del estado de cuenta dura 30 días, así que un aviso de 30 días antes lo marcaría siempre "por vencer".
    const status = datedStatus(files.length > 0, dates.liquidity ?? "", STATEMENT_STALE_DAYS);
    return status === "expiring" ? "valid" : status;
  }
    if (id === "entity" || id === "pfs") return fileStatus(files.length > 0);
    if (id === "track") {
      if (noPriorExits) return "valid";
      if (rows.length === 0) return "missing";
      const incomplete = rows.some((row) => !row.property.trim() || row.proofs.length === 0);
      return incomplete ? "incomplete" : "valid";
    }
    if (id === "bpr" || id === "lph") return "soon";
    return "missing";
  };

  const done = (status: SlotStatus) => status === "valid" || status === "expiring";
  const requiredIds = ["id", "entity", "liquidity", "track"];
  const optionalIds = ["bpr", "pfs"];
  const requiredDone = requiredIds.filter((id) => done(statusOf(id))).length;
  const optionalDone = optionalIds.filter((id) => done(statusOf(id))).length;

  const badge = (status: SlotStatus) => {
    const tone =
      status === "valid"
        ? "bg-success-soft text-success"
        : status === "expired"
          ? "bg-crit-soft text-crit"
          : status === "expiring" || status === "incomplete"
            ? "bg-amber-soft text-amber"
            : "bg-surface text-ink-3";
    return (
      <span className={`shrink-0 whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tone}`}>
        {v.status[status]}
      </span>
    );
  };

  const pending = v.todos.map((todo) => ({ ...todo, status: statusOf(todo.id) }));

  const renderCard = (slot: (typeof v.slots)[number]) => {
    const files = filesBySlot[slot.id] ?? [];
    const status = statusOf(slot.id);
    const upload = slot.id !== "bpr" && slot.id !== "lph" && slot.id !== "track";
    const tip = [slot.stores, slot.rule].filter(Boolean).join(" ");
    return (
      <article key={slot.id} className="flex flex-col rounded-lg border border-rule bg-surface-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 break-words text-[14px] font-bold text-ink">{slot.name}</div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="relative inline-flex">
              <button
                type="button"
                aria-label={v.details}
                aria-expanded={openTip === slot.id}
                onClick={() => setOpenTip(openTip === slot.id ? null : slot.id)}
                onBlur={() => setOpenTip((cur) => (cur === slot.id ? null : cur))}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-rule text-[11px] font-bold text-ink-2 cursor-pointer"
              >
                ?
              </button>
              {openTip === slot.id && (
                <span role="tooltip" className="absolute right-0 top-6 z-10 w-56 rounded-md border border-rule bg-surface p-2 text-left text-[12px] font-normal text-ink-2 shadow">
                  {tip}
                </span>
              )}
            </span>
            {badge(status)}
          </div>
        </div>

        {slot.id === "track" && (
          <label className="mt-3 flex items-center gap-2 text-[12px] font-bold text-ink-2">
            <input
              type="checkbox"
              role="switch"
              checked={noPriorExits}
              onChange={(e) => setNoPriorExits(e.target.checked)}
            />
            {v.noPriorExits}
          </label>
        )}

        {slot.id === "insurance" && (
          <div className="mt-3 grid gap-2">
            <label className="text-[12px] font-bold text-ink-2">
              {v.insuranceAgent.name}
              <input className={field} value={agent.name} onChange={(e) => setAgent({ ...agent, name: e.target.value })} />
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="text-[12px] font-bold text-ink-2">
                {v.insuranceAgent.phone}
                <input className={field} value={agent.phone} onChange={(e) => setAgent({ ...agent, phone: e.target.value })} />
              </label>
              <label className="text-[12px] font-bold text-ink-2">
                {v.insuranceAgent.email}
                <input className={field} type="email" value={agent.email} onChange={(e) => setAgent({ ...agent, email: e.target.value })} />
              </label>
            </div>
          </div>
        )}

        {(slot.id === "id" || slot.id === "insurance" || slot.id === "liquidity") && (
          <label className="mt-3 block text-[12px] font-bold text-ink-2">
            {v.dates[slot.id as "id" | "insurance" | "liquidity"]}
            <input
              type="date"
              className={field}
              value={dates[slot.id] ?? ""}
              onChange={(e) => setDates({ ...dates, [slot.id]: e.target.value })}
            />
          </label>
        )}

        {slot.id === "liquidity" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" disabled className="rounded-md border border-rule bg-surface px-3 py-1.5 text-[12px] font-bold text-ink-3 cursor-not-allowed">
              {v.plaidButton}
            </button>
            <span className="text-[12px] text-ink-3">{v.plaidSoon}</span>
          </div>
        )}

        {upload && <VaultDrop files={files} onFiles={(next) => setSlotFiles(slot.id, next)} copy={v.upload} />}

        {slot.id === "track" && !noPriorExits && (
          <div className="mt-3">
            <div className="flex flex-col gap-3">
              {rows.map((row, index) => (
                <div key={row.id} className="rounded-md border border-rule bg-surface p-2">
                  <div className="grid gap-2">
                    <label className="text-[12px] font-bold text-ink-2">
                      {v.track.property}
                      <input className={field} value={row.property} onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, property: e.target.value } : r)))} />
                    </label>
                    <label className="text-[12px] font-bold text-ink-2">
                      {v.track.dates}
                      <input className={field} value={row.dates} onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, dates: e.target.value } : r)))} />
                    </label>
                    <label className="text-[12px] font-bold text-ink-2">
                      {v.track.role}
                      <input className={field} value={row.role} onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, role: e.target.value } : r)))} />
                    </label>
                    <label className="text-[12px] font-bold text-ink-2">
                      {v.track.deal}
                      <input className={field} value={row.deal} onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, deal: e.target.value } : r)))} />
                    </label>
                  </div>
                  <label className="mt-2 flex items-center gap-2 text-[12px] font-bold text-ink-2">
                    <input
                      type="checkbox"
                      checked={row.onTitle}
                      onChange={(e) => setRows(rows.map((r) => (r.id === row.id ? { ...r, onTitle: e.target.checked } : r)))}
                    />
                    {v.track.onTitle}
                  </label>
                  <p className="mt-2 text-[12px] text-ink-2">{v.track.proof}</p>
                  <VaultDrop
                    files={row.proofs}
                    onFiles={(proofs) => setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, proofs } : r)))}
                    copy={v.upload}
                  />
                  <button
                    type="button"
                    onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
                    className="mt-2 text-[12px] font-bold text-ink-3 cursor-pointer"
                  >
                    {v.track.remove} {index + 1}
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setRows([
                  ...rows,
                  { id: Math.random().toString(36).slice(2), property: "", dates: "", role: "", deal: "", onTitle: false, proofs: [] },
                ])
              }
              className="mt-3 rounded-md border border-rule bg-surface px-3 py-1.5 text-[12px] font-bold text-ink cursor-pointer"
            >
              {v.track.add}
            </button>
          </div>
        )}

        {slot.id === "bpr" && <p className="mt-3 text-[12px] text-ink-2">{v.generated.bpr}</p>}
        {slot.id === "lph" && <p className="mt-3 text-[12px] text-ink-2">{v.generated.lph}</p>}
      </article>
    );
  };

  const requiredSlots = v.slots.filter((slot) => !slot.optional && slot.id !== "bpr" && slot.id !== "pfs");
  const optionalSlots = v.slots.filter((slot) => slot.optional);

  return (
    <section className="mb-8 rounded-xl border border-rule bg-surface p-5">
      <h2 className="text-[18px] font-extrabold text-ink">{v.title}</h2>
      <p className="mt-1 text-[13px] text-ink-2">{v.sub}</p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[13px] font-bold text-ink">{v.readiness}</div>
          <div className="mt-1 text-[20px] font-black text-ink">
            {requiredDone}/{requiredIds.length} {v.readinessRequired}
          </div>
          <div className="text-[12px] text-ink-2">
            {optionalDone}/{optionalIds.length} {v.readinessOptional}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-amber bg-amber-soft p-3">
        <div className="text-[13px] font-bold text-ink">{v.pendingTitle}</div>
        <ul className="mt-3 flex flex-col gap-2">
          {pending.filter((todo) => !done(todo.status)).map((todo) => (
            <li key={todo.id} className="flex items-start justify-between gap-2 rounded-md bg-surface px-3 py-2">
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-ink">{todo.name}</div>
                <p className="mt-0.5 text-[12px] text-ink-2">{todo.reason}</p>
              </div>
              {badge(todo.status)}
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-5 text-[14px] font-extrabold text-ink">{v.requiredGroup}</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {requiredSlots.map(renderCard)}
      </div>

      <h3 className="mt-5 text-[14px] font-extrabold text-ink">{v.optionalGroup}</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {optionalSlots.map(renderCard)}
      </div>
    </section>
  );
}
