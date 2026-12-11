import { cacheLife } from "next/cache";
import { domToReact, htmlToDOM, type DOMNode } from "html-react-parser";
import type { MediaFragment, MediaSeason } from "~/generated/graphql";
import { fetchSeasonalAnime } from "~/graphql/seasonalAnime";
import { getEpisodeSummary } from "~/lib/anime/episodes";
import { SeasonChart } from "./SeasonChart";

function plainText(nodes: DOMNode[]): string {
  return nodes
    .map((node): string => {
      if (node.type === "text") return node.data;
      if (node.type === "tag")
        return node.name === "br" ? " " : plainText(node.children as DOMNode[]);
      return "";
    })
    .join("");
}

// Parse AniList markup once on the server. Keep links and formatting in the full synopsis.
function toChartItem(media: MediaFragment) {
  const { statusLabel, episodesText, upcoming } = getEpisodeSummary(media);
  const description = htmlToDOM(media.description ?? "");
  return {
    id: media.id,
    title: media.title?.romaji ?? "Untitled",
    studios: media.studios?.nodes?.filter((studio) => studio !== null) ?? [],
    genres: media.genres?.filter((genre) => genre !== null) ?? [],
    status: statusLabel,
    score: media.averageScore ?? 0,
    cover: media.coverImage?.large,
    url: media.siteUrl,
    source: media.source?.toLowerCase().replaceAll("_", " "),
    episodes: episodesText,
    upcoming,
    preview: plainText(description).replace(/\s+/g, " ").trim().slice(0, 320),
    description: media.description ? domToReact(description) : null,
  };
}

export type ChartItem = ReturnType<typeof toChartItem>;

export const AsyncAnimeList = async (props: {
  year: number;
  season: MediaSeason;
}) => {
  "use cache";
  cacheLife("seasonalAnime");

  const seasonalAnime = await fetchSeasonalAnime(props);
  const name = `${props.season.toLowerCase()} ${props.year}`;
  return (
    <SeasonChart
      key={name}
      name={name}
      items={seasonalAnime.map(toChartItem)}
    />
  );
};
