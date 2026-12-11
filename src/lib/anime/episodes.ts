import type { MediaStatus, MediaFragment } from "~/generated/graphql";

const STATUS_LABELS: Partial<Record<MediaStatus, string>> = {
  FINISHED: "Finished",
  RELEASING: "Airing",
  NOT_YET_RELEASED: "Upcoming",
  CANCELLED: "Cancelled",
  HIATUS: "Hiatus",
};

const getStatusLabel = (status?: MediaStatus | null) =>
  (status ? STATUS_LABELS[status] : undefined) ?? "Status Unknown";

const canHaveUpcomingEpisode = (status?: MediaStatus) =>
  status === "RELEASING" || status === "NOT_YET_RELEASED";

const MULTI_EPISODE_PREMIERE_WINDOW_SECONDS = 2 * 60 * 60;

export const getUpcomingAiringEpisodes = (media: MediaFragment) => {
  const schedule = [
    media.nextAiringEpisode,
    ...(media.airingSchedule?.nodes ?? []),
  ]
    .filter(
      (airing): airing is NonNullable<typeof airing> =>
        Boolean(airing) && typeof airing?.airingAt === "number",
    )
    .map(({ airingAt, episode }) => ({ airingAt, episode }))
    .filter(
      (airing, index, all) =>
        all.findIndex(
          (candidate) =>
            candidate.episode === airing.episode &&
            candidate.airingAt === airing.airingAt,
        ) === index,
    )
    .sort((a, b) => a.airingAt - b.airingAt);

  const first = schedule[0];
  if (!first) return [];

  return schedule.filter(
    ({ airingAt }) =>
      airingAt - first.airingAt <= MULTI_EPISODE_PREMIERE_WINDOW_SECONDS,
  );
};

export const getEpisodeSummary = (media: MediaFragment) => {
  const status = media.status ?? undefined;
  const upcoming = canHaveUpcomingEpisode(status)
    ? getUpcomingAiringEpisodes(media)
    : [];
  const total = media.episodes;
  const next = upcoming[0]?.episode;
  const aired = status === "RELEASING" && next ? next - 1 : null;

  let episodesText = "";
  if (total != null) {
    const count = aired == null ? total : `${aired} / ${total}`;
    episodesText = `${count} ${total === 1 ? "episode" : "episodes"}`;
  } else if (aired != null) {
    episodesText = `${aired} ${aired === 1 ? "episode" : "episodes"} aired`;
  }

  return { statusLabel: getStatusLabel(status), episodesText, upcoming };
};
