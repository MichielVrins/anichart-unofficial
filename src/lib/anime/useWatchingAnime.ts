"use client";

import useSWR from "swr";
import { readScheduleCache, refreshSchedules } from "./browserSchedule";
import { FRESH_MS } from "./scheduleCache";

export function useWatchingAnime(watching: number[], ready: boolean) {
  const ids = [...new Set(watching)].sort((a, b) => a - b);
  const cached = ready ? readScheduleCache() : {};
  const { data, isValidating, error, mutate } = useSWR(
    ready && ids.length ? (["watching", ids] as const) : null,
    ([, requestedIds]) => refreshSchedules(requestedIds),
    {
      fallbackData: ids.flatMap((id) =>
        cached[id]?.anime ? [cached[id].anime] : [],
      ),
      refreshInterval: FRESH_MS,
      dedupingInterval: FRESH_MS,
      focusThrottleInterval: FRESH_MS,
      errorRetryInterval: FRESH_MS,
    },
  );
  return {
    anime: data ?? [],
    refreshing: isValidating,
    error:
      error instanceof Error
        ? error.message
        : error
          ? "The schedule could not be refreshed."
          : null,
    refresh: () => {
      void mutate();
    },
  };
}
