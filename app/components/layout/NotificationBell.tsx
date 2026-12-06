"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { useUnreadNotifications, NOTIFICATIONS_EVENT } from "@/app/lib/useUnreadNotifications";
import { HOME_BY_ROLE, roleForPath } from "@/app/lib/roles";
import { api } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { destino } from "@/app/components/ambos/NotificationsList";
import type { Notification, Paginated } from "@/app/types/api";
import { useSite } from "./SiteShell";

export default function NotificationBell() {
  const { t } = useSite();
  const pathname = usePathname();
  const router = useRouter();
  const role = roleForPath(pathname);
  const unread = useUnreadNotifications();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    api<Paginated<Notification>>(`${API_ROUTES.notifications.base}?page=1&pageSize=20`)
      .then((d) => setItems(d.items.filter((i) => i.type !== "MESSAGE_RECEIVED")))
      .catch(() => setItems([]));
    const fuera = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", fuera);
    return () => document.removeEventListener("mousedown", fuera);
  }, [open]);

  if (!role) return null;
  const home = HOME_BY_ROLE[role];

  const abrir = async (n: Notification) => {
    setOpen(false);
    if (!n.isRead) {
      try {
        await api(API_ROUTES.notifications.read(n.id), { method: "POST" });
        window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
      } catch {}
    }
    router.push(destino(role, n) ?? `${home}/notifications`);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t.nav.notifications}
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border border-rule bg-transparent text-ink-2 transition-colors hover:border-accent hover:text-accent"
      >
        <Bell aria-hidden className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-crit px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-[420px] w-[320px] overflow-y-auto rounded-lg border border-rule bg-surface p-2 shadow-lg">
          {items.length === 0 && <div className="p-3 text-[12px] text-ink-3">{t.notifications.empty}</div>}
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => abrir(n)}
              className="block w-full cursor-pointer rounded border-none bg-transparent p-2 text-left hover:bg-[#f6f9fc]"
            >
              <div className={`text-[12px] font-bold ${n.isRead ? "text-ink" : "text-accent"}`}>{n.title}</div>
              <div className="line-clamp-2 text-[11px] text-ink-3">{n.body}</div>
            </button>
          ))}
          <Link
            href={`${home}/notifications`}
            onClick={() => setOpen(false)}
            className="mt-1 block p-2 text-center text-[12px] font-bold text-accent no-underline hover:underline"
          >
            {t.notifications.title}
          </Link>
        </div>
      )}
    </div>
  );
}
