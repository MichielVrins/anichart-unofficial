import { cacheLife } from "next/cache";
import { AsyncAnimeList } from "~/app/_components/AnimeList";
import { SeasonView } from "~/app/_components/SeasonView";
import { getCurrentAnimeSeason } from "~/lib/seasons";

export default async function Home() {
  "use cache";
  cacheLife("seasonalAnime");

  const date = new Date();
  const year = date.getFullYear();
  const season = getCurrentAnimeSeason(date);

  return (
    <SeasonView year={year.toString()} season={season}>
      <main className="flex min-h-screen flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-12 sm:px-4 sm:py-8">
          <AsyncAnimeList year={year} season={season} />
        </div>
      </main>
    </SeasonView>
  );
}
