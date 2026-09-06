import type { GetWatchingAnimeQuery } from "~/generated/graphql";

export type ReleaseAnime = {
  id: number;
  title: string;
  cover: string | null;
  url: string | null;
  status: string | null;
  episodes: { episode: number; airingAt: number }[];
};

export type Release = {
  anime: ReleaseAnime;
  episode: number;
  airingAt: number;
};

type WatchingMedia = NonNullable<
  NonNullable<NonNullable<GetWatchingAnimeQuery["Page"]>["media"]>[number]
>;

export function toReleaseAnime(media: WatchingMedia): ReleaseAnime {
  return {
    id: media.id,
    title: media.title?.romaji ?? "Untitled anime",
    cover: media.coverImage?.large ?? null,
    url: media.siteUrl ?? null,
    status: media.status ?? null,
    episodes: [media.nextAiringEpisode, ...(media.airingSchedule?.nodes ?? [])]
      .filter((episode) => episode != null)
      .map(({ episode, airingAt }) => ({ episode, airingAt })),
  };
}

export function getReleaseSchedule(
  anime: ReleaseAnime[],
  watching: ReadonlySet<number>,
  now: number,
) {
  const scheduled: Release[] = [];
  const unscheduled: ReleaseAnime[] = [];
  for (const show of anime) {
    if (
      !watching.has(show.id) ||
      show.status === "FINISHED" ||
      show.status === "CANCELLED"
    )
      continue;
    const seen = new Set<string>();
    const episodes = show.episodes.filter(({ episode, airingAt }) => {
      if (
        (show.status !== "RELEASING" && show.status !== "NOT_YET_RELEASED") ||
        !Number.isFinite(airingAt) ||
        airingAt <= now ||
        !Number.isFinite(episode)
      ) {
        return false;
      }
      const key = `${episode}:${airingAt}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (!episodes.length) unscheduled.push(show);
    for (const episode of episodes) scheduled.push({ anime: show, ...episode });
  }
  scheduled.sort(
    (a, b) =>
      a.airingAt - b.airingAt ||
      a.anime.title.localeCompare(b.anime.title) ||
      a.episode - b.episode,
  );
  unscheduled.sort((a, b) => a.title.localeCompare(b.title));
  return { scheduled, unscheduled };
}
