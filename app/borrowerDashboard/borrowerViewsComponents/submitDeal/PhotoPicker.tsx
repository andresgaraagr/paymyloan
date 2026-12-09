"use client";

// Fotos del paso 2: solo en memoria del navegador (NB-79: el back aún no guarda fotos de propiedad).
// Se redimensionan a 1600 px para la vista previa del deck. Los nombres de archivo solo se ven aquí,
// en el editor del dueño; el deck del prestamista nunca los muestra.
import { useRef, useState } from "react";
/* eslint-disable @next/next/no-img-element -- object URLs locales, next/image no aplica */
import type { Photo } from "./analyzerModel";
import type { DA } from "./steps";
import { HELP, SMALL_BTN, fill } from "./fields";

export const PHOTO_LIMITS = { max: 8, each: 8 * 1024 * 1024, total: 24 * 1024 * 1024, edge: 1600 };
const TYPES = ["image/jpeg", "image/png", "image/webp"];

async function resize(file: File): Promise<Blob> {
  if (typeof createImageBitmap !== "function") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, PHOTO_LIMITS.edge / Math.max(bmp.width, bmp.height));
  if (scale === 1) { bmp.close(); return file; }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((res) => canvas.toBlob((b) => res(b ?? file), file.type === "image/png" ? "image/png" : file.type, 0.86));
}

export default function PhotoPicker({ photos, onChange, c }: { photos: Photo[]; onChange: (p: Photo[]) => void; c: DA }) {
  const k = c.photos;
  const input = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const add = async (list: FileList | null) => {
    if (!list?.length) return;
    const errs: string[] = [];
    const next = [...photos];
    let total = next.reduce((a, p) => a + p.size, 0);
    setBusy(true);
    for (const file of Array.from(list)) {
      if (next.length >= PHOTO_LIMITS.max) { errs.push(k.errMax); break; }
      if (!TYPES.includes(file.type)) { errs.push(fill(k.errType, { name: file.name })); continue; }
      if (file.size > PHOTO_LIMITS.each) { errs.push(fill(k.errSize, { name: file.name })); continue; }
      try {
        const blob = await resize(file);
        if (total + blob.size > PHOTO_LIMITS.total) { errs.push(k.errTotal); break; }
        total += blob.size;
        next.push({ id: `${Date.now().toString(36)}-${next.length}-${file.name}`, name: file.name, url: URL.createObjectURL(blob), size: blob.size, blob });
      } catch {
        errs.push(fill(k.errRead, { name: file.name }));
      }
    }
    setBusy(false);
    setErrors(errs);
    onChange(next);
    if (input.current) input.current.value = "";
  };

  const remove = (id: string) => {
    const p = photos.find((x) => x.id === id);
    if (p) URL.revokeObjectURL(p.url);
    onChange(photos.filter((x) => x.id !== id));
  };
  const makePrimary = (id: string) => {
    const p = photos.find((x) => x.id === id);
    if (p) onChange([p, ...photos.filter((x) => x.id !== id)]);
  };

  return (
    <div>
      <h3 className="text-[16px] font-bold text-ink">{k.title}</h3>
      <p className={HELP} id="photos-sub">{k.sub}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-rule-strong bg-surface-2 px-3 py-3">
        <input ref={input} id="analyzer-photos" type="file" multiple accept={TYPES.join(",")} className="sr-only" aria-describedby="photos-sub photos-note" onChange={(e) => add(e.target.files)} />
        <label htmlFor="analyzer-photos" className="cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#4f46e5] [input:focus-visible+&]:outline [input:focus-visible+&]:outline-2 [input:focus-visible+&]:outline-offset-2 [input:focus-visible+&]:outline-accent">
          {k.choose}
        </label>
        <span className="text-[12.5px] text-ink-2" aria-live="polite">{busy ? k.processing : fill(k.count, { n: photos.length })}</span>
      </div>
      <p id="photos-note" className={HELP}>{k.note}</p>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 space-y-0.5">
          {errors.map((e, i) => <li key={i} className="text-[12px] font-semibold text-crit">{e}</li>)}
        </ul>
      )}
      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className={`min-w-0 overflow-hidden rounded-lg border bg-surface ${i === 0 ? "border-2 border-accent" : "border-rule-strong"}`}>
              <img src={p.url} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="p-2">
                <p className="truncate text-[11.5px] text-ink-2" title={p.name}>{p.name}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <button type="button" aria-pressed={i === 0} aria-label={fill(k.primaryAria, { name: p.name })} onClick={() => makePrimary(p.id)} className={i === 0 ? "rounded-lg border border-accent bg-accent px-3 py-1.5 text-[12px] font-bold text-white" : SMALL_BTN}>{k.primary}</button>
                  <button type="button" aria-label={fill(k.removeAria, { name: p.name })} onClick={() => remove(p.id)} className={SMALL_BTN}>{k.remove}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
