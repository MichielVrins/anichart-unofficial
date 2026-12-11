"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDownWideNarrow,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { useWatchStatuses, WATCH_STATUSES } from "~/lib/anime/watchStatus";
import { AnimeCard, AnimeDetails } from "./AnimeCard";
import type { ChartItem } from "./AnimeList";

const titleOrder = new Intl.Collator("en", { numeric: true });

export function SeasonChart({
  name,
  items,
}: {
  name: string;
  items: ChartItem[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Popularity");
  const [showFilters, setShowFilters] = useState(false);
  const [genre, setGenre] = useState("");
  const [status, setStatus] = useState("");
  const [label, setLabel] = useState("");
  const [selected, setSelected] = useState<ChartItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const openDetails = useCallback((item: ChartItem) => {
    setSelected(item);
    dialog.current?.showModal();
  }, []);
  const search = useRef<HTMLInputElement>(null);
  const labels = useWatchStatuses();

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        (event.target instanceof Element &&
          event.target.closest(
            "input, select, textarea, [contenteditable], [role=menu]",
          )) ||
        dialog.current?.open
      )
        return;
      event.preventDefault();
      window.scrollTo({ top: 0 });
      search.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  const genres = [...new Set(items.flatMap((item) => item.genres))].sort();
  const statuses = [...new Set(items.map((item) => item.status))].sort();
  const filterCount = [genre, status, label].filter(Boolean).length;
  const clearFilters = () => {
    setGenre("");
    setStatus("");
    setLabel("");
  };
  const term = query.trim().toLowerCase();
  const results = items.filter(
    (item) =>
      (!genre || item.genres.includes(genre)) &&
      (!status || item.status === status) &&
      (!label || labels?.[item.id] === label) &&
      (!term ||
        item.title.toLowerCase().includes(term) ||
        item.studios.some((studio) =>
          studio.name.toLowerCase().includes(term),
        )),
  );
  if (sort === "Rating") results.sort((a, b) => b.score - a.score);
  if (sort === "Title")
    results.sort((a, b) => titleOrder.compare(a.title, b.title));

  return (
    <main className="chart-width pb-12">
      <div className="flex items-center justify-between gap-3 py-4 sm:py-6 lg:py-7">
        <div className="flex items-baseline gap-3 max-md:sr-only">
          <h1 className="text-2xl font-bold capitalize tracking-tight">
            {name}
          </h1>
          <span role="status" className="text-sm text-muted-foreground">
            {results.length} anime
          </span>
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
          <div className="chart-control min-w-0 flex-1 font-normal text-muted-foreground focus-within:border-ring focus-within:ring-1 focus-within:ring-ring md:max-w-[260px]">
            <Search size={17} className="shrink-0" aria-hidden />
            <input
              ref={search}
              type="text"
              inputMode="search"
              aria-label="Search by anime title or studio"
              aria-keyshortcuts="/"
              placeholder="Search anime"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              className="min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none sm:text-sm"
            />
            {query ? (
              <button
                className="-mr-2 grid h-9 w-9 place-items-center hover:text-foreground"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
              >
                <X size={16} />
              </button>
            ) : (
              <kbd
                aria-hidden
                className="hidden rounded border px-1.5 font-sans text-xs md:block"
              >
                /
              </kbd>
            )}
          </div>
          <button
            className="chart-control aria-expanded:border-primary aria-expanded:text-primary"
            aria-label={
              filterCount ? `Filters, ${filterCount} active` : "Filters"
            }
            aria-expanded={showFilters}
            aria-controls="filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={16} aria-hidden />
            <span className="hidden sm:inline">Filters</span>
            {filterCount > 0 && (
              <span className="text-primary">{filterCount}</span>
            )}
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="chart-control"
              aria-label={`Sort by ${sort.toLowerCase()}`}
            >
              <ArrowDownWideNarrow size={17} aria-hidden />
              <span className="hidden min-[470px]:inline">{sort}</span>
              <ChevronDown
                size={15}
                className="hidden text-muted-foreground min-[470px]:block"
                aria-hidden
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                {["Popularity", "Rating", "Title"].map((value) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {value}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div id="filters" hidden={!showFilters}>
        <div className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end sm:gap-3">
          <select
            aria-label="Genre"
            className="chart-control"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
          >
            <option value="">All genres</option>
            {genres.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            aria-label="Airing status"
            className="chart-control"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            aria-label="Watch label"
            className="chart-control"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          >
            <option value="">All labels</option>
            {WATCH_STATUSES.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            className="px-2 text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
            onClick={clearFilters}
            disabled={!filterCount}
          >
            Reset filters
          </button>
        </div>
      </div>
      {!results.length && (
        <div className="py-16 text-center">
          <h2 className="text-lg font-semibold">
            {items.length
              ? "No matching anime"
              : "No anime announced for this season yet"}
          </h2>
          {items.length > 0 && (
            <button
              className="mt-3 p-2 text-sm font-medium text-primary hover:underline"
              onClick={() => {
                setQuery("");
                clearFilters();
              }}
            >
              Clear search and filters
            </button>
          )}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:gap-5 min-[1220px]:grid-cols-3">
        {results.map((item, index) => (
          <AnimeCard
            key={item.id}
            item={item}
            priority={index < 3}
            onOpen={openDetails}
          />
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="anime-title"
        className="max-h-[88dvh] w-[min(94%,38rem)] rounded-xl bg-card text-foreground shadow-xl backdrop:bg-black/50"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => setSelected(null)}
      >
        <div className="relative flex max-h-[88dvh] flex-col">
          <button
            type="button"
            className="absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center rounded-md bg-card hover:bg-muted"
            aria-label="Close details"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          {selected && <AnimeDetails item={selected} />}
        </div>
      </dialog>
    </main>
  );
}
