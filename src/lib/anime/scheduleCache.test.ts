import assert from "node:assert/strict";
import test from "node:test";
import { parseScheduleCache, staleScheduleIds } from "./scheduleCache.ts";

const now = 1_000_000_000;
const entry = {
  fetchedAt: now - 10_000,
  anime: {
    id: 1,
    title: "Test",
    cover: null,
    url: null,
    status: "RELEASING",
    episodes: [{ episode: 2, airingAt: now }],
  },
};

void test("cached entries survive reloads and only stale or missing IDs need requests", () => {
  const cache = parseScheduleCache(
    JSON.stringify({ 1: entry, 2: { fetchedAt: now - 60_000, anime: null } }),
    now,
  );
  assert.deepEqual(staleScheduleIds([1, 2, 3, 3], cache, now), [2, 3]);
  assert.deepEqual(cache[1], entry);
});

void test("corrupt, mismatched, future and expired entries are discarded individually", () => {
  const cache = parseScheduleCache(
    JSON.stringify({
      1: entry,
      2: entry,
      3: { fetchedAt: now + 1, anime: null },
      4: { fetchedAt: now - 7 * 86400_000, anime: null },
      5: { fetchedAt: now, anime: {} },
    }),
    now,
  );
  assert.deepEqual(Object.keys(cache), ["1"]);
  for (const raw of ["broken", "null", "[]"])
    assert.deepEqual(parseScheduleCache(raw, now), {});
});

void test("missing results are cached briefly and invalid IDs are not requested", () => {
  const cache = { 1: { fetchedAt: now, anime: null } };
  assert.deepEqual(staleScheduleIds([1, -1, NaN, 1.5, 2], cache, now), [2]);
  assert.deepEqual(staleScheduleIds([1], cache, now + 60_000), [1]);
});

void test("cache is bounded to the 500 newest entries", () => {
  const entries = Object.fromEntries(
    Array.from({ length: 510 }, (_, i) => [
      i + 1,
      { fetchedAt: now - i, anime: null },
    ]),
  );
  const cache = parseScheduleCache(JSON.stringify(entries), now);
  assert.equal(Object.keys(cache).length, 500);
  assert.ok(cache[1]);
  assert.equal(cache[510], undefined);
});
