import { memo } from "react";
import { ArrowUpRight, CircleCheck, Clock3 } from "lucide-react";
import { useWatchStatus, WATCH_STATUSES } from "~/lib/anime/watchStatus";
import type { ChartItem } from "./AnimeList";
import { RatingBadge } from "./RatingBadge";
import { Countdown } from "./Countdown";
import { WatchLabelButton } from "./WatchLabelButton";

function Cover({ item, priority }: { item: ChartItem; priority?: boolean }) {
  return (
    <div className="relative h-full bg-muted">
      {item.cover && (
        // Serve directly from AniList to reuse browser and CDN caching.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          width={175}
          height={247}
          alt=""
          src={item.cover}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <RatingBadge score={item.score} />
    </div>
  );
}

export const AnimeCard = memo(function AnimeCard({
  item,
  priority,
  onOpen,
}: {
  item: ChartItem;
  priority: boolean;
  onOpen: (item: ChartItem) => void;
}) {
  const studio = item.studios.map((node) => node.name).join(", ");
  const StatusIcon = item.status === "Finished" ? CircleCheck : Clock3;
  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-colors hover:border-muted-foreground/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
      <div className="grid flex-1 grid-cols-[min(38%,9rem)_minmax(0,1fr)] sm:grid-cols-[min(38%,10rem)_minmax(0,1fr)]">
        <div className="min-h-[192px] sm:min-h-[216px]">
          <Cover item={item} priority={priority} />
        </div>
        <div className="flex min-w-0 flex-col p-3 sm:p-4">
          <h2 className="text-base font-semibold leading-snug tracking-tight sm:text-[17px] sm:leading-[1.3]">
            <button
              type="button"
              className="block max-w-full text-left after:absolute after:inset-0 hover:text-primary focus-visible:outline-none"
              aria-label={`Show details for ${item.title}`}
              aria-haspopup="dialog"
              onClick={() => onOpen(item)}
            >
              <span className="line-clamp-2 text-balance break-words">
                {item.title}
              </span>
            </button>
          </h2>
          <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
            {studio}
            {studio && item.source && " · "}
            <span className="capitalize">{item.source}</span>
          </p>
          {item.preview && (
            <p className="mt-3 line-clamp-3 break-words text-[13px] leading-5 text-faded">
              {item.preview}
            </p>
          )}
          <div className="mt-auto pt-3 text-xs font-medium">
            {item.upcoming.length ? (
              <Countdown episodes={item.upcoming} />
            ) : (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <StatusIcon size={15} className="shrink-0" aria-hidden />
                {item.status}
                {item.episodes && ` · ${item.episodes}`}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex min-h-11 items-center gap-2 border-t pl-4 pr-1.5">
        <span className="flex-1 truncate text-xs font-medium text-muted-foreground">
          {item.genres.join(" · ")}
        </span>
        <WatchLabelButton mediaId={item.id} title={item.title} />
      </div>
    </article>
  );
});

export function AnimeDetails({ item }: { item: ChartItem }) {
  const { status, setStatus } = useWatchStatus(item.id);
  return (
    <>
      <div className="overflow-y-auto overscroll-contain p-5 sm:p-7">
        <div className="flex gap-4 sm:gap-6">
          <div className="aspect-[7/10] w-1/3 shrink-0 self-start overflow-hidden rounded-md">
            <Cover item={item} />
          </div>
          <div className="min-w-0 flex-1 space-y-2 break-words text-sm text-muted-foreground">
            <h2
              id="anime-title"
              className="pr-7 text-lg font-bold leading-tight tracking-tight text-foreground sm:text-2xl"
            >
              {item.title}
            </h2>
            <p>{item.genres.join(" · ")}</p>
            <p>
              {item.status}
              {item.episodes && ` · ${item.episodes}`}
            </p>
            {item.upcoming.length > 0 && (
              <Countdown episodes={item.upcoming} showDate />
            )}
            {item.source && (
              <p>
                Source{" "}
                <span className="capitalize text-foreground">
                  {item.source}
                </span>
              </p>
            )}
            <div className="flex flex-wrap gap-x-2">
              {item.studios.map((studio) =>
                studio.siteUrl ? (
                  <a
                    key={studio.id}
                    href={studio.siteUrl}
                    className="underline underline-offset-2 hover:text-primary"
                  >
                    {studio.name}
                  </a>
                ) : (
                  <span key={studio.id}>{studio.name}</span>
                ),
              )}
            </div>
          </div>
        </div>
        {item.description && (
          <div className="mt-5 break-words text-sm/relaxed text-faded [&_a]:underline">
            {item.description}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-3 sm:px-7">
        <select
          aria-label="Watch label"
          className="chart-control"
          value={status ?? ""}
          onChange={(event) => {
            const next = WATCH_STATUSES.find(
              (option) => option.value === event.target.value,
            );
            setStatus(next?.value ?? null);
          }}
        >
          <option value="">
            {status ? "Remove label" : "Add watch label"}
          </option>
          {WATCH_STATUSES.map(({ label, value }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {item.url && (
          <a
            className="inline-flex h-10 items-center gap-1 text-sm font-medium hover:underline"
            href={item.url}
          >
            AniList <ArrowUpRight size={16} aria-hidden />
          </a>
        )}
      </div>
    </>
  );
}
