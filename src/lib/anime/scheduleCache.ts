import { z } from "zod";
import type { ReleaseAnime } from "./releases";

export const SCHEDULE_CACHE_KEY = "anichart-unofficial:schedules:v1";
export const FRESH_MS = 60_000;
const entrySchema = z.object({
  fetchedAt: z.number().finite().nonnegative(),
  anime: z
    .object({
      id: z.number().int().positive(),
      title: z.string(),
      cover: z.string().nullable(),
      url: z.string().nullable(),
      status: z.string().nullable(),
      episodes: z.array(
        z.object({
          episode: z.number().finite(),
          airingAt: z.number().finite(),
        }),
      ),
    })
    .nullable(),
});
export type ScheduleCache = Record<
  string,
  { fetchedAt: number; anime: ReleaseAnime | null }
>;

export function parseScheduleCache(
  raw: string | null,
  now: number,
): ScheduleCache {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const entries: ScheduleCache = {};
    for (const [id, candidate] of Object.entries(value)) {
      const result = entrySchema.safeParse(candidate);
      if (
        result.success &&
        /^[1-9]\d*$/.test(id) &&
        (result.data.anime === null || result.data.anime.id === Number(id)) &&
        result.data.fetchedAt <= now &&
        now - result.data.fetchedAt < 7 * 86400_000
      ) {
        entries[id] = result.data;
      }
    }
    return Object.fromEntries(
      Object.entries(entries)
        .sort((a, b) => b[1].fetchedAt - a[1].fetchedAt)
        .slice(0, 500),
    );
  } catch {
    return {};
  }
}

export function staleScheduleIds(
  ids: number[],
  cache: ScheduleCache,
  now: number,
) {
  return [...new Set(ids)].filter(
    (id) =>
      Number.isSafeInteger(id) &&
      id > 0 &&
      (!cache[id] || now - cache[id].fetchedAt >= FRESH_MS),
  );
}
