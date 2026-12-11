import assert from "node:assert/strict";
import { test } from "node:test";
import type { MediaStatus } from "~/generated/graphql";
import { getEpisodeSummary } from "./episodes.ts";

await test("airing summaries distinguish episode progress from the known total", () => {
  const show = {
    id: 1,
    status: "RELEASING" as MediaStatus,
    nextAiringEpisode: { episode: 11, airingAt: 500 },
  };
  assert.equal(getEpisodeSummary(show).episodesText, "10 episodes aired");
  assert.equal(
    getEpisodeSummary({ ...show, episodes: 12 }).episodesText,
    "10 / 12 episodes",
  );
  assert.equal(
    getEpisodeSummary({ ...show, nextAiringEpisode: null }).episodesText,
    "",
  );
});

await test("upcoming shows keep both premiere times without reporting episodes aired", () => {
  const first = { episode: 1, airingAt: 500 };
  const second = { episode: 2, airingAt: 2300 };
  const show = {
    id: 2,
    status: "NOT_YET_RELEASED" as MediaStatus,
    nextAiringEpisode: first,
    airingSchedule: { nodes: [second, first, { episode: 3, airingAt: 8000 }] },
  };
  assert.deepEqual(getEpisodeSummary(show), {
    statusLabel: "Upcoming",
    episodesText: "",
    upcoming: [first, second],
  });
});

await test("a finished film has one episode and no countdown even if the cached schedule is stale", () => {
  assert.deepEqual(
    getEpisodeSummary({
      id: 3,
      status: "FINISHED" as MediaStatus,
      episodes: 1,
      nextAiringEpisode: { episode: 1, airingAt: 500 },
    }),
    { statusLabel: "Finished", episodesText: "1 episode", upcoming: [] },
  );
});
