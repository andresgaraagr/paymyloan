"use client";
import NotificationsList from "@/app/components/ambos/NotificationsList";
import { useSite } from "@/app/components/layout/SiteShell";

export default function NotificationsPage() {
  const { t } = useSite();
  return (
    <div>
      {t.uiV13.notifications.note && <p className="mb-4 text-[13px] text-ink-3">{t.uiV13.notifications.note}</p>}
      <NotificationsList />
    </div>
  );
}
