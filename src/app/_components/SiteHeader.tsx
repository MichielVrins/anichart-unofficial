"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, Grid2X2, Menu, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { ModeToggle } from "./ModeToggle";

const views = [
  { href: "/", label: "Season chart", icon: Grid2X2, value: "browse" },
  {
    href: "/watching",
    label: "Up next",
    icon: CalendarClock,
    value: "watching",
  },
] as const;

export function SiteHeader({
  children,
  view,
}: {
  children: ReactNode;
  view: "browse" | "watching";
}) {
  const { theme, setTheme } = useTheme();
  const destinations = views.filter((item) => item.value !== view);
  return (
    <header className="site-header border-b text-faded">
      <div className="flex items-center gap-2 px-2 py-3 sm:px-3">
        <div className="min-w-0 flex-1">{children}</div>
        <nav
          className="site-header-actions items-center gap-4"
          aria-label="Main navigation"
        >
          {destinations.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium hover:text-foreground"
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
          <ModeToggle />
        </nav>
        <div className="site-header-overflow shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                title="Open menu"
                aria-label="Open menu"
                className="w-8"
              >
                <Menu className="h-5 w-5" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {destinations.map(({ href, label, icon: Icon }) => (
                <DropdownMenuItem key={href} asChild>
                  <Link href={href} className="gap-2">
                    <Icon className="h-4 w-4" aria-hidden />
                    {label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                <DropdownMenuRadioItem value="light">
                  <Sun className="h-4 w-4" aria-hidden />
                  Light
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">
                  <Moon className="h-4 w-4" aria-hidden />
                  Dark
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">
                  <Monitor className="h-4 w-4" aria-hidden />
                  System
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
