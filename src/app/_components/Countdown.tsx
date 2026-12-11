"use client";
import { Clock3 } from "lucide-react";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { useEffect, useState } from "react";

dayjs.extend(duration);

export const Countdown: React.FC<{
  episodes: { episode: number; airingAt: number }[];
  showDate?: boolean;
}> = ({ episodes, showDate }) => {
  // https://nextjs.org/docs/messages/next-prerender-current-time#reactive-use-case
  const [currentTime, setTime] = useState(0);
  useEffect(() => {
    const updateTime = () => setTime(dayjs().unix());
    const initialTimer = window.setTimeout(updateTime, 0);
    const interval = window.setInterval(updateTime, 30_000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);
  const upcomingEpisodes = episodes.filter(
    ({ airingAt }) => airingAt > currentTime,
  );

  const formatTimeUntil = (airingAt: number) => {
    const difference = dayjs.duration(
      Math.ceil((airingAt - currentTime) / 60),
      "minutes",
    );
    const days = Math.floor(difference.asDays());
    const hours = difference.hours();
    const minutes = difference.minutes();

    return [
      days > 0 ? `${days}d` : null,
      hours > 0 ? `${hours}h` : null,
      minutes > 0 ? `${minutes}m` : null,
    ]
      .filter(Boolean)
      .join(" ");
  };

  return (
    <span
      className={`flex flex-col font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 ${currentTime === 0 || upcomingEpisodes.length === 0 ? "invisible" : ""}`}
      aria-hidden={currentTime === 0 || upcomingEpisodes.length === 0}
    >
      <span className="sr-only">
        {upcomingEpisodes.length > 1 ? "Double premiere:" : "Next episode:"}
      </span>
      {episodes.map(({ episode, airingAt }) => (
        <span
          className={`flex items-center gap-1.5 ${airingAt <= currentTime ? "invisible" : ""}`}
          key={`${episode}-${airingAt}`}
          aria-hidden={airingAt <= currentTime}
        >
          <Clock3 size={15} className="shrink-0" aria-hidden />
          <time
            dateTime={new Date(airingAt * 1000).toISOString()}
            title={
              currentTime
                ? new Date(airingAt * 1000).toLocaleString()
                : undefined
            }
          >
            Ep {episode} in{" "}
            {currentTime === 0 || airingAt <= currentTime
              ? "0m"
              : formatTimeUntil(airingAt)}
            {showDate && currentTime > 0 && (
              <span className="block text-xs font-normal text-muted-foreground">
                {new Date(airingAt * 1000).toLocaleString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                  timeZoneName: "short",
                })}
              </span>
            )}
          </time>
        </span>
      ))}
    </span>
  );
};
