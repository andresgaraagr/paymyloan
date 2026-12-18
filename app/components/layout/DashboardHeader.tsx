"use client";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useSite } from "./SiteShell";
import { CONTAINER } from "../ui";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "../ambos/ThemeToggle";
import LangToggle from "../ambos/LangToggle";

export default function DashboardHeader() {
  const { t, lang, setLang, resolvedTheme, toggleTheme } = useSite();

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-bg">
      <div className={`${CONTAINER} flex h-16 items-center justify-between gap-2 sm:gap-4`}>
        <Link
          href="/"
          className="font-serif text-[1.15rem] font-semibold tracking-[-0.01em] text-ink no-underline"
        >
          {t.nav.brand}
          <span className="text-accent">{t.nav.brandSuffix}</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <NotificationBell />
          <LangToggle className="eyebrow h-11 min-w-11 rounded-[2px] border border-rule px-2 text-ink-2 hover:border-accent hover:text-accent" />
          <ThemeToggle className="h-11 w-11 rounded-[2px] border border-rule text-ink-2 hover:border-accent hover:text-accent" iconSize={18} />
          <Link
            href="/"
            className="ml-2 flex items-center gap-2 text-sm sm:ml-4 font-medium text-ink-2 transition-colors hover:text-crit"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.logout}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}