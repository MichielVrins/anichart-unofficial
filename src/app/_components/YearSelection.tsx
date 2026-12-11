"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { MediaSeason } from "~/generated/graphql";
import { getSupportedYears } from "~/lib/seasons";

const subscribeToYearChanges = () => () => undefined;
const getBrowserYear = () => new Date().getFullYear();

export const YearSelection = (props: {
  year: string;
  season: MediaSeason;
  onNavigate: (selection: { year: string; season: MediaSeason }) => void;
}) => {
  const currentYear = useSyncExternalStore(
    subscribeToYearChanges,
    getBrowserYear,
    () => Number(props.year),
  );
  const supportedYears = getSupportedYears(currentYear);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Year, ${props.year}`}
        className="flex h-9 items-center gap-1 rounded-md border bg-card px-2 text-sm font-medium hover:bg-muted sm:gap-3 sm:px-3"
      >
        <span>{props.year}</span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] min-w-24 overflow-y-auto">
        {supportedYears.map((year) => (
          <DropdownMenuItem key={year} asChild>
            <Link
              className="flex w-full py-1.5 pl-8 pr-2"
              href={`/anime/${year}/${props.season.toLowerCase()}`}
              aria-current={year.toString() === props.year ? "page" : undefined}
              onNavigate={(event) => {
                event.preventDefault();
                props.onNavigate({
                  year: year.toString(),
                  season: props.season,
                });
              }}
            >
              {year.toString() === props.year ? (
                <Check className="absolute left-2 h-4 w-4" />
              ) : null}
              {year}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
