"use client";
import { useEffect, useState } from "react";
import { api } from "./apiFetch";
import { API_ROUTES } from "./endpoints";
import type { Notification, Paginated } from "@/app/types/api";

// El listado de notificaciones dispara este evento al marcar leídas, para que
// el punto de la campana se apague sin esperar al siguiente poll.
export const NOTIFICATIONS_EVENT = "pml:notifications";

// Un solo poller compartido por todos los componentes montados (layout +
// campana): antes cada uno traía su intervalo y duplicaba cada request.
const POLL_MS = 30_000;
const subs = new Set<(n: number) => void>();
let last = 0;
let stop: (() => void) | null = null;

const load = () =>
  // ponytail: unread-count no filtra por tipo y los mensajes tienen su
  // propio punto; se cuentan las no leidas (max 100) sin MESSAGE_RECEIVED.
  api<Paginated<Notification>>(`${API_ROUTES.notifications.base}?isRead=false&pageSize=100`)
    .then((d) => {
      last = d.items.filter((i) => i.type !== "MESSAGE_RECEIVED").length;
      subs.forEach((s) => s(last));
    })
    .catch(() => {}); // el badge es accesorio: ante error se queda como estaba

function start() {
  load();
  const tick = () => !document.hidden && load();
  const id = setInterval(tick, POLL_MS);
  document.addEventListener("visibilitychange", tick);
  window.addEventListener(NOTIFICATIONS_EVENT, load);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", tick);
    window.removeEventListener(NOTIFICATIONS_EVENT, load);
  };
}

export function useUnreadNotifications() {
  const [unread, setUnread] = useState(last);
  useEffect(() => {
    subs.add(setUnread);
    if (subs.size === 1) stop = start();
    else setUnread(last);
    return () => {
      subs.delete(setUnread);
      if (!subs.size) { stop?.(); stop = null; }
    };
  }, []);
  return unread;
}
