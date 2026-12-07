import { apiFetch } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { liveCopy } from "@/app/lib/liveCopy";
import { notify } from "@/app/components/ambos/Toast";

// Descifrado en el back: hay que pedir con token y abrir como blob (no sirve <a href>).
export async function openDoc(id: string, name: string, download: boolean) {
  const res = await apiFetch(API_ROUTES.documents.content(id) + (download ? "?download=1" : ""));
  if (!res.ok) return void notify("error", liveCopy().forms.documents.openError);
  const url = URL.createObjectURL(await res.blob());
  if (download) {
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    a.click();
  } else window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
