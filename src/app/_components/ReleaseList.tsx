"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock, RefreshCw } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  getReleaseSchedule,
  type Release,
  type ReleaseAnime,
} from "~/lib/anime/releases";
import { useWatchStatuses } from "~/lib/anime/watchStatus";
import { useWatchingAnime } from "~/lib/anime/useWatchingAnime";
import { WatchLabelButton } from "./WatchLabelButton";

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabel(timestamp: number, now: number) {
  const date = new Date(timestamp * 1000);
  const today = new Date(now * 1000);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formatted = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(date);
  if (dayKey(date) === dayKey(today)) return `Today, ${formatted}`;
  if (dayKey(date) === dayKey(tomorrow)) return `Tomorrow, ${formatted}`;
  return formatted;
}

function relativeTime(timestamp: number, now: number) {
  const minutes = Math.max(1, Math.ceil((timestamp - now) / 60));
  if (minutes < 60) return `in ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `in ${hours}h ${minutes % 60}m`;
  return `in ${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export function ReleaseList() {
  const statuses = useWatchStatuses();
  const [now, setNow] = useState(0);
  const watchingIds = Object.entries(statuses ?? {})
    .filter(([, status]) => status === "watching")
    .map(([id]) => Number(id))
    .sort((a, b) => a - b);
  const { anime, refreshing, error, refresh } = useWatchingAnime(
    watchingIds,
    statuses !== null,
  );

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      setNow(Date.now() / 1000);
    };
    const initial = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const watching = new Set(watchingIds);
  const { scheduled, unscheduled } = getReleaseSchedule(anime, watching, now);
  const currentIds = new Set(anime.map(({ id }) => id));
  const missingAnime = [...watching].filter((id) => !currentIds.has(id)).length;
  const groups = new Map<string, Release[]>();
  for (const release of scheduled) {
    const key = dayKey(new Date(release.airingAt * 1000));
    const group = groups.get(key) ?? [];
    group.push(release);
    groups.set(key, group);
  }
  const ready = statuses !== null && now !== 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Up next</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Watching · All seasons
        </p>
      </div>

      {!ready ||
      (refreshing && watching.size > 0 && missingAnime === watching.size) ? (
        <div
          aria-label="Loading your schedule"
          aria-busy="true"
          className="space-y-6"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex h-20 animate-pulse gap-4"
              aria-hidden
            >
              <div className="h-[68px] w-12 shrink-0 rounded bg-muted" />
              <div className="flex-1 space-y-3 py-2">
                <div className="h-4 w-2/3 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {(refreshing || error || missingAnime > 0) && (
            <div className="mb-6 flex flex-wrap items-center gap-3 border-l-2 border-border pl-3 text-sm text-muted-foreground">
              <p>
                {refreshing
                  ? "Updating schedules..."
                  : error
                    ? "Some schedules could not be refreshed. Showing available data."
                    : `${missingAnime} anime could not be found on AniList.`}
              </p>
              {error && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={refreshing}
                  onClick={refresh}
                  className="gap-2"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                    aria-hidden
                  />
                  Retry
                </Button>
              )}
            </div>
          )}
          {watching.size === 0 ? (
            <div className="border-y py-12 text-center">
              <CalendarClock
                className="mx-auto mb-4 h-7 w-7 text-muted-foreground"
                aria-hidden
              />
              <h2 className="text-lg font-medium">No watching anime yet</h2>
              <Link
                href="/"
                className="mt-4 inline-flex h-10 items-center text-sm font-medium underline underline-offset-4"
              >
                Browse season chart
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {[...groups].map(([key, releases]) => (
                <section key={key} aria-labelledby={`day-${key}`}>
                  <h2
                    id={`day-${key}`}
                    className="border-b pb-3 text-sm font-semibold"
                  >
                    {dayLabel(releases[0]!.airingAt, now)}
                  </h2>
                  <ol className="divide-y">
                    {releases.map((release) => (
                      <ReleaseRow
                        key={`${release.anime.id}-${release.episode}-${release.airingAt}`}
                        anime={release.anime}
                        release={release}
                        now={now}
                      />
                    ))}
                  </ol>
                </section>
              ))}
              {unscheduled.length > 0 && (
                <section aria-labelledby="unscheduled">
                  <h2
                    id="unscheduled"
                    className="border-b pb-3 text-sm font-semibold"
                  >
                    Awaiting schedule
                  </h2>
                  <ul className="divide-y">
                    {unscheduled.map((show) => (
                      <ReleaseRow key={show.id} anime={show} now={now} />
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}

function ReleaseRow({
  anime,
  release,
  now,
}: {
  anime: ReleaseAnime;
  release?: Release;
  now: number;
}) {
  const status =
    anime.status === "FINISHED"
      ? "Finished"
      : anime.status === "HIATUS"
        ? "On hiatus"
        : anime.status === "CANCELLED"
          ? "Cancelled"
          : "Time to be announced";
  return (
    <li className="grid grid-cols-[48px_minmax(0,1fr)_28px] items-center gap-x-3 gap-y-1 py-4 sm:grid-cols-[56px_minmax(0,1fr)_160px_28px] sm:gap-x-5">
      <div className="col-start-1 row-span-2 row-start-1 h-[68px] w-12 overflow-hidden rounded bg-muted sm:h-20 sm:w-14">
        {anime.cover && (
          // Reuse AniList's CDN and covers already cached by the season chart.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anime.cover}
            alt=""
            width={56}
            height={80}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="col-start-2 row-start-1 min-w-0 self-end sm:row-span-2 sm:self-center">
        <h3 className="break-words text-sm font-semibold sm:text-base">
          {anime.url ? (
            <a href={anime.url} className="hover:underline">
              {anime.title}
            </a>
          ) : (
            anime.title
          )}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          {release ? `Episode ${release.episode}` : status}
        </p>
      </div>
      {release && (
        <div className="col-start-2 row-start-2 flex flex-wrap items-center gap-x-2 self-start text-xs sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:block sm:self-center sm:text-right sm:text-sm">
          <time
            dateTime={new Date(release.airingAt * 1000).toISOString()}
            title={new Date(release.airingAt * 1000).toLocaleString()}
            className="font-medium"
          >
            {new Intl.DateTimeFormat(undefined, {
              hour: "numeric",
              minute: "2-digit",
              timeZoneName: "short",
            }).format(release.airingAt * 1000)}
          </time>
          <span className="text-muted-foreground sm:mt-1 sm:block">
            {relativeTime(release.airingAt, now)}
          </span>
        </div>
      )}
      <div className="col-start-3 row-span-2 row-start-1 sm:col-start-4">
        <WatchLabelButton mediaId={anime.id} />
      </div>
    </li>
  );
}
