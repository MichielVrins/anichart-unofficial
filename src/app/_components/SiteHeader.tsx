import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, Grid2X2 } from "lucide-react";
import { ModeToggle } from "./ModeToggle";

export function SiteHeader({ children }: { children?: ReactNode }) {
  const Icon = children ? CalendarClock : Grid2X2;
  return (
    <header className="sticky top-0 z-30 border-b bg-card">
      <div className="chart-width flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-4">
        <Link
          href="/"
          className="flex h-14 items-center gap-2 text-xl font-bold tracking-tight sm:h-16"
          aria-label="AniChart-Unofficial home"
        >
          <svg
            viewBox="0 0 34 30"
            className="h-7 w-8 text-primary"
            fill="currentColor"
            aria-hidden
          >
            <path d="M0 29 13 1h8l13 28h-8L17 9 8 29zM12 28l5-11 5 11z" />
          </svg>
          <span className="flex flex-col leading-none">
            AniChart
            <span className="mt-0.5 text-[11px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground">
              Unofficial
            </span>
          </span>
        </Link>
        {children}
        <nav
          className="flex items-center gap-2 sm:gap-4"
          aria-label="Main navigation"
        >
          <Link
            href={children ? "/watching" : "/"}
            className="flex h-10 items-center gap-2 text-sm font-medium hover:text-primary"
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden />
            {children ? "Up next" : "Season chart"}
          </Link>
          <div className="h-5 border-l" />
          <ModeToggle />
        </nav>
      </div>
    </header>
  );
}
