import { ClientError } from "graphql-request";
import { GetWatchingAnimeDocument } from "~/generated/graphql";
import { client } from "~/graphql/graphqlClient";
import { toReleaseAnime } from "./releases";
import {
  parseScheduleCache,
  SCHEDULE_CACHE_KEY,
  staleScheduleIds,
  type ScheduleCache,
} from "./scheduleCache";

const NEXT_REQUEST_KEY = "anichart-unofficial:anilist-next-request";
let cache: ScheduleCache = {};
let nextRequest = 0;
let queue: Promise<unknown> = Promise.resolve();

export function readScheduleCache() {
  try {
    const stored = parseScheduleCache(
      localStorage.getItem(SCHEDULE_CACHE_KEY),
      Date.now(),
    );
    for (const [id, entry] of Object.entries(stored)) {
      if (!cache[id] || entry.fetchedAt > cache[id].fetchedAt)
        cache[id] = entry;
    }
  } catch {
    /* Storage can be disabled; keep the in-memory cache. */
  }
  return cache;
}

function saveCache() {
  cache = parseScheduleCache(JSON.stringify(cache), Date.now());
  try {
    localStorage.setItem(SCHEDULE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* Memory fallback. */
  }
}

function deferRequests(until: number) {
  nextRequest = until;
  try {
    localStorage.setItem(NEXT_REQUEST_KEY, String(until));
  } catch {
    /* Memory fallback. */
  }
}

async function fetchBatch(ids: number[]) {
  readScheduleCache();
  const missing = staleScheduleIds(ids, cache, Date.now());
  if (!missing.length) return;
  try {
    nextRequest = Math.max(
      nextRequest,
      Number(localStorage.getItem(NEXT_REQUEST_KEY)) || 0,
    );
  } catch {
    /* Memory fallback. */
  }
  const delay = nextRequest - Date.now();
  if (delay > 2500)
    throw new Error(
      "Waiting before retrying AniList. Please try again shortly.",
    );
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  // Leave headroom under 30 requests/minute, including across tabs with Web Locks.
  deferRequests(Date.now() + 2500);
  const result = await client
    .request({
      document: GetWatchingAnimeDocument,
      variables: { ids: missing },
      signal: AbortSignal.timeout(15_000),
    })
    .catch((error: unknown) => {
      const retry =
        error instanceof ClientError &&
        error.response.headers instanceof Headers
          ? error.response.headers.get("Retry-After")
          : null;
      const seconds = Number(retry);
      const retryAt =
        retry && !Number.isFinite(seconds)
          ? Date.parse(retry)
          : Date.now() + (seconds || 60) * 1000;
      deferRequests(
        Math.max(Date.now() + 60_000, Number.isFinite(retryAt) ? retryAt : 0),
      );
      const status =
        error instanceof ClientError ? error.response.status : null;
      throw new Error(
        status === 429
          ? "AniList's request limit was reached. Please try again shortly."
          : status
            ? `AniList could not load the schedule (HTTP ${status}).`
            : error instanceof Error && error.name === "TimeoutError"
              ? "AniList took too long to respond. Please try again."
              : "Could not connect to AniList. Check your connection and try again.",
        { cause: error },
      );
    });
  if (!Array.isArray(result.Page?.media)) {
    deferRequests(Date.now() + 60_000);
    throw new Error("AniList returned incomplete data.");
  }
  const shows = new Map(
    result.Page.media
      .filter((show) => show != null)
      .map((show) => [show.id, toReleaseAnime(show)]),
  );
  const fetchedAt = Date.now();
  for (const id of missing)
    cache[id] = { fetchedAt, anime: shows.get(id) ?? null };
  saveCache();
}

export async function refreshSchedules(ids: number[]) {
  for (let offset = 0; offset < ids.length; offset += 50) {
    const batch = ids.slice(offset, offset + 50);
    const run = async () => {
      if (navigator.locks) {
        await navigator.locks.request("anichart-anilist", () =>
          fetchBatch(batch),
        );
      } else {
        await fetchBatch(batch);
      }
    };
    const task = queue.then(run, run);
    queue = task.catch(() => undefined);
    await task;
  }
  return ids.flatMap((id) => (cache[id]?.anime ? [cache[id].anime] : []));
}
