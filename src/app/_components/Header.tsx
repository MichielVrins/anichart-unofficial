"use client";

import Link from "next/link";
import { Flower2, Leaf, Snowflake, Sun } from "lucide-react";
import { MediaSeason } from "~/generated/graphql";
import { ANIME_SEASONS } from "~/lib/seasons";
import { SiteHeader } from "./SiteHeader";
import { YearSelection } from "./YearSelection";

const icons = {
  [MediaSeason.Winter]: Snowflake,
  [MediaSeason.Spring]: Flower2,
  [MediaSeason.Summer]: Sun,
  [MediaSeason.Fall]: Leaf,
};

type Selection = {
  year: string;
  season: MediaSeason;
};

export function Header(
  props: Selection & { onNavigate: (selection: Selection) => void },
) {
  return (
    <SiteHeader>
      <nav
        className="order-last flex h-11 w-full items-center justify-between min-[900px]:order-none min-[900px]:h-16 min-[900px]:w-auto min-[900px]:gap-7"
        aria-label="Anime season"
      >
        {ANIME_SEASONS.map((season) => {
          const Icon = icons[season];
          return (
            <Link
              key={season}
              className="relative flex h-full items-center gap-2 text-[13px] font-medium capitalize text-muted-foreground hover:text-foreground aria-[current]:font-semibold aria-[current]:text-primary aria-[current]:after:absolute aria-[current]:after:inset-x-0 aria-[current]:after:bottom-0 aria-[current]:after:h-0.5 aria-[current]:after:bg-primary sm:text-sm"
              href={`/anime/${props.year}/${season.toLowerCase()}`}
              aria-current={season === props.season ? "page" : undefined}
              onNavigate={(event) => {
                event.preventDefault();
                props.onNavigate({ year: props.year, season });
              }}
            >
              <Icon
                className="hidden h-[17px] w-[17px] min-[510px]:block"
                aria-hidden
              />
              {season.toLowerCase()}
            </Link>
          );
        })}
        <YearSelection {...props} />
      </nav>
    </SiteHeader>
  );
}
