# AGENTS.md

This guide is the repository contract for coding agents working in this
repository.

## Current Product Boundary

Court Finder lists Berlin tennis and padel venues with external booking links
in `src/lib/berlin.ts`. Never treat external calendars as live or fully booked.
Only `/api/berlin-times` verifies today's listed indoor starts at Wittenau.
Use its public default-day GET only. Treat failures as unknown. Guest prices
are not slots and exclude any future USC credit or refund.
California tennis and pickleball use rec.us, weather and travel context.
Berlin ping pong uses `public/berlin-tables.json`, a separate ODbL database.
Keep attribution and access uncertainty visible. Never route the entire snapshot,
use check dates as condition reports, or imply table reservations or occupancy.
Hide restricted sites by default and never route to them. Keep reviewed photo
credits, source links and licenses with the resized images (see README).

Do not reintroduce login, friends, favourites, private match history, D1
persistence, OAuth metadata, bearer-token APIs, or protected user data unless
the user explicitly asks for a new private feature.

## Commands

- `npm run dev` - Next.js dev server. It calls real rec.us and Mapbox APIs.
- `npm test` - Vitest unit tests followed by the Playwright docs smoke tests.
- `npm run test:unit` - Run the Vitest unit suite once.
- `npm run test:docs` - Playwright docs smoke tests at desktop and mobile sizes.
- `npm run typecheck` - TypeScript check without a production bundle.
- `npm run build` - Next.js production build.
- `npm run cf:build` - Build the Cloudflare Workers bundle in `.open-next/`.
- `npm run cf:dev` - Run the built Worker locally with Wrangler.
- `npm run cf:deploy` - Deploy to Cloudflare Workers.

There is no linter config or formatter. Do not invent commands that are not in
`package.json`.

## Architecture

- Next.js 16 App Router frontend deployed to Cloudflare Workers via OpenNext.
- The home page is `src/app/page.tsx`; it composes `useCourts`,
  `useTravelTimes`, and `useUserLocation`.
- `MapView` uses `react-map-gl` and Mapbox GL. `/api/directions` proxies Mapbox
  Directions so the browser never receives the secret token.
- Tailwind CSS v4 is used directly through `src/app/globals.css`.
- The docs page in `src/app/docs/page.tsx` uses a Mintlify-style left nav,
  right "On this page" rail, clickable screenshot previews, and a light/dark
  toggle. Light mode is the default.

## Public Routes

- `/` - app UI.
- `/docs` - documentation page.
- `/docs.md`, `/llms.txt`, `/llm.txt` - text documentation for agents/tools.
- `/openapi.json` - OpenAPI 3.1 contract.
- `/.well-known/api-catalog`, `/.well-known/agent-skills/index.json`, and
  `/.well-known/agent-skills/sf-tennis/SKILL.md` - discovery metadata.
- `/api/courts`, `/api/berlin-times`, `/api/directions`, `/api/health` - public API routes.

`src/middleware.ts` adds Link discovery headers on `/` and `/docs`, serves
Markdown for those pages when `Accept: text/markdown` is requested, applies
security headers, and rate-limits API, HTML, and discovery surfaces
(`/llms.txt`, `/openapi.json`, `/.well-known/*`, `/robots.txt`, etc.).

## Availability Data Flow

rec.us's bulk availability endpoint returns theoretical schedule slots. It does
not reflect actual bookings. Worse, since Sep 2026 rec.us edge-filtering 403s
every availability endpoint (`/v1/locations/availability`,
`/v1/sites/{id}/availability`, `/v1/locations/{id}/schedule`) for server
runtimes (Cloudflare Workers gets the ALB block page), while the metadata
endpoints keep working. Keep the existing split flow:

1. Server (`src/lib/recus.ts`, `/api/courts`): per-location
   `/v1/locations/{id}` for the city's configured `locationIds` in `CITIES`
   returns metadata only (`availableSlots: []`, `slotsPending: true`), cached
   with `s-maxage=METADATA_CACHE_SECONDS`.
2. Browser (`useCourts` via `src/lib/availability-client.ts`): per-court
   `/v1/sites/{id}/availability` for every court, batched 15 at a time, merged
   client-side. rec.us serves real browsers (CORS `*`; same calls as rec.us's
   own frontend). A single court failing yields no slots for that court, never
   a total failure.

Weather is attached client-side (`src/lib/weather-client.ts`, Open-Meteo
direct); failures leave slots without weather rather than failing the load.
Don't move slot fetching back server-side — it 403s. If rec.us adds a
location, add its UUID to the city's `locationIds`.

Cities live in `CITIES` in `src/lib/constants.ts`. Sports are filtered by
`SPORT_ID_TENNIS` and `SPORT_ID_PICKLEBALL`.

## Environment

Required in `.env.local` for development and as Worker secrets in production:

- `NEXT_PUBLIC_MAPBOX_TOKEN` - public Mapbox token for map tiles.
- `MAPBOX_SECRET_TOKEN` - server-side token for `/api/directions`.

## Verification

After a fresh `npm ci`, install Chromium before running the docs tests:

```bash
npx playwright install --with-deps chromium
```

Then, for ordinary code changes, run:

```bash
npm test
npm run typecheck
npm run build
```

For Worker/deployment-sensitive changes, also run:

```bash
NEXT_PUBLIC_MAPBOX_TOKEN=pk.test MAPBOX_SECRET_TOKEN=pk.test npm run cf:build
```

For docs or visual changes, use Playwright screenshots and a Lighthouse pass on
`/docs` when practical. Check desktop and mobile for horizontal overflow, broken
theme states, and screenshot modal behavior.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
