# AniChart-Unofficial

AniChart-Unofficial is a seasonal anime browser built with Next.js and the public
[AniList GraphQL API](https://docs.anilist.co/). It ranks a season by
popularity and shows episode counts, airing status, studios, ratings, and live
countdowns for upcoming episodes—including multi-episode premieres.

## Features

- Browse anime by year and season
- See upcoming episode countdowns that update in the browser
- Detect closely scheduled multi-episode premieres
- See Watching anime from any season in a release list grouped by local date
- Switch between light, dark, and system themes
- Generate fully typed GraphQL operations from the AniList schema

## Tech stack

The project uses a trimmed-down version of the T3 Stack, retaining the parts
that suit this app without the full T3 feature set.

- Next.js 16 with React 19
- TypeScript
- Tailwind CSS and Radix UI
- GraphQL Request and GraphQL Code Generator
- `@t3-oss/env-nextjs` with Zod for environment validation

## Getting started

Requirements:

- Node.js 20.9 or newer
- pnpm 11.10.0

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The app does not currently require environment variables. If variables are
added later, document them in `.env.example` and validate them in `src/env.js`.

## Scripts

| Command             | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `pnpm dev`          | Start the development server                              |
| `pnpm build`        | Create a production build                                 |
| `pnpm start`        | Run the production server                                 |
| `pnpm lint`         | Run ESLint                                                |
| `pnpm typecheck`    | Check TypeScript types                                    |
| `pnpm test`         | Test release ordering and data projection (Node.js 22.6+) |
| `pnpm format`       | Format the repository with Prettier                       |
| `pnpm format:check` | Check formatting without changing files                   |
| `pnpm codegen`      | Regenerate GraphQL types and operations                   |

## GraphQL code generation

GraphQL operations live in `src/graphql/*.graphql`. After changing an
operation or fragment, regenerate `src/generated/graphql.ts`:

```bash
pnpm codegen
```

The generated file is committed so a fresh checkout can type-check and build
without contacting the AniList schema endpoint.

## Vercel caching and performance

The homepage and prebuilt seasons include the anime grid in their cached HTML.
The homepage evaluates the current date inside `use cache`, so revalidation can
advance the season without a redirect or proxy. Builds only prebuild the current
year to limit AniList requests; other years are generated on demand.

The `seasonalAnime` cache profile checks for new data after 60 seconds. Its long
expiration keeps idle visits eligible for stale-while-revalidate: the first visit
after inactivity can see old data while a background refresh runs. Revalidation
is request-driven, not a scheduled job or a freshness guarantee. Open tabs keep
their current episode data until navigation or reload; countdowns tick locally.

AniList results use `use cache: remote` so Vercel instances can share data between
the homepage and season routes. Rendered components use `use cache`. Cover images
below the first row load lazily, and countdowns receive only episode timestamps.

Verify performance against a production deployment, not `next dev`. Inspect
`x-vercel-cache` (`HIT` or `STALE`) and `age` on the HTML response, and compare
browser network requests with caching enabled. A first-ever visit to an unbuilt
season still needs to fetch AniList data. Local production tests cannot measure
Vercel's distributed cache or function cold starts.

## Watching schedule

`/watching` is a static shell. The browser queries AniList directly for watched
IDs, across all seasons, in batches of up to 50. Each query requests only titles,
covers, statuses, URLs, and upcoming episode times. Existing ID-only labels work
without migration. No personal schedule requests go through Vercel.

Results are cached per anime in localStorage, fresh for 60 seconds and retained
for up to seven days (at most 500 entries). Cached results display while stale
entries refresh. Cache survives redeployments on the same origin, but is specific
to the browser and does not transfer between preview URLs. Unavailable storage
falls back to memory. Failed refreshes preserve the last successful results.

SWR owns the request lifecycle: loading/error state, deduplication, visible-page
polling, focus/reconnect refresh, and retries. The only schedule effect updates
the local countdown clock; it does not fetch data or synchronize request state.

Requests are serialized and spaced at least 2.5 seconds apart, with Web Locks
coordinating tabs where supported. HTTP errors respect Retry-After with at least
60 seconds of backoff. Other apps sharing the user's IP can still consume the
upstream rate limit; this is not a dedicated quota.

The view lists the upcoming episodes returned by `nextAiringEpisode` and the first
two future `airingSchedule` entries, deduplicated and sorted by airtime. It is not
a complete broadcast calendar. Times use the browser's time zone. Expired entries
drop out locally, and the visible schedule refreshes every minute and on return
after inactivity, fetching only stale or missing IDs. Shows without a future time
remain under Awaiting schedule. Homepage countdown behavior is unchanged.

Use the bookmark on a chart entry or open its details to set a watch label.
Search (shortcut `/`) matches titles and studios in the selected season. Genre,
airing status, watch label, and sorting are applied locally to that season.

## Data and attribution

Anime metadata and images come from AniList. This project is not affiliated
with or endorsed by AniList. Please follow the
[AniList API terms of use](https://docs.anilist.co/guide/terms-of-use)
when deploying or extending the application.
