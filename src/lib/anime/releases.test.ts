import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getReleaseSchedule,
  toReleaseAnime,
  type ReleaseAnime,
} from "./releases.ts";

const show = (
  id: number,
  episodes: ReleaseAnime["episodes"],
  status = "RELEASING",
): ReleaseAnime => ({
  id,
  title: `Anime ${id}`,
  cover: null,
  url: null,
  status,
  episodes,
});

await test("only watching shows appear, ordered by next release rather than popularity", () => {
  const anime = [
    show(1, [{ episode: 8, airingAt: 400 }]),
    show(2, [{ episode: 2, airingAt: 200 }]),
    show(3, [{ episode: 1, airingAt: 150 }]),
  ];
  assert.deepEqual(
    getReleaseSchedule(anime, new Set([1, 2]), 100).scheduled.map(
      (release) => release.anime.id,
    ),
    [2, 1],
  );
});

await test("overlapping nextAiringEpisode and schedule entries are deduplicated without losing a double premiere", () => {
  const anime = show(1, [
    { episode: 1, airingAt: 200 },
    { episode: 1, airingAt: 200 },
    { episode: 2, airingAt: 200 },
  ]);
  assert.deepEqual(
    getReleaseSchedule([anime], new Set([1]), 100).scheduled.map(
      ({ episode }) => episode,
    ),
    [1, 2],
  );
});

await test("elapsed episodes disappear, while later scheduled episodes remain", () => {
  const anime = show(1, [
    { episode: 1, airingAt: 100 },
    { episode: 2, airingAt: 200 },
  ]);
  assert.deepEqual(
    getReleaseSchedule([anime], new Set([1]), 100).scheduled.map(
      ({ episode }) => episode,
    ),
    [2],
  );
  assert.deepEqual(getReleaseSchedule([anime], new Set([1]), 200).unscheduled, [
    anime,
  ]);
});

await test("missing or invalid schedules await a release time", () => {
  const anime = [show(1, []), show(2, [{ episode: 1, airingAt: NaN }])];
  const schedule = getReleaseSchedule(anime, new Set([1, 2, 3, 999]), 100);
  assert.equal(schedule.scheduled.length, 0);
  assert.deepEqual(schedule.unscheduled, anime);
});

await test("finished and cancelled shows are excluded even with stale future episodes", () => {
  const anime = [
    show(1, [], "FINISHED"),
    show(2, [{ episode: 10, airingAt: 200 }], "FINISHED"),
    show(3, [], "CANCELLED"),
    show(4, [{ episode: 1, airingAt: 200 }], "CANCELLED"),
  ];
  const watching = new Set([1, 2, 3, 4]);
  assert.deepEqual(getReleaseSchedule(anime, watching, 100), {
    scheduled: [],
    unscheduled: [],
  });
  assert.deepEqual([...watching], [1, 2, 3, 4]);
});

await test("releasing, upcoming and paused shows without a time still await a schedule", () => {
  const anime = [
    show(1, [], "RELEASING"),
    show(2, [], "NOT_YET_RELEASED"),
    show(3, [], "HIATUS"),
  ];
  assert.deepEqual(getReleaseSchedule(anime, new Set([1, 2, 3]), 100), {
    scheduled: [],
    unscheduled: anime,
  });
});

await test("the browser payload omits descriptions and unrelated metadata", () => {
  const media = {
    id: 1,
    description: "A long synopsis",
    title: { romaji: "Example" },
    status: null,
    nextAiringEpisode: { episode: 1, airingAt: 200 },
    airingSchedule: { nodes: [null, { episode: 2, airingAt: 300 }] },
  };
  const projected = toReleaseAnime(media);
  assert.equal(projected.title, "Example");
  assert.equal("description" in projected, false);
  assert.deepEqual(projected.episodes, [
    { episode: 1, airingAt: 200 },
    { episode: 2, airingAt: 300 },
  ]);
});
