# Court Finder

[Berlin tennis](https://tennis.marvinaziz.de/?city=berlin&sport=tennis) and [padel](https://tennis.marvinaziz.de/?city=berlin&sport=padel) booking calendars, plus live tennis and pickleball availability for San Francisco and Mountain View.

[Live app](https://tennis.marvinaziz.de) |
[Docs](https://tennis.marvinaziz.de/docs) |
[OpenAPI](https://tennis.marvinaziz.de/openapi.json)

<!-- README preview (animated, no sound). Click for the project page. -->

[![California demo](.github/demo.gif)](https://tennis.marvinaziz.de)

## What It Does

Choose a city and sport to see venues on a map or in a list. In Berlin, share the URL to open the selected `spot`. The nearest booking strip cycles through the filtered venues by straight-line distance from your location or city center. Open a venue for route estimates and payment rules.

Berlin venues are maintained in `src/lib/berlin.ts`. Their `availabilityStatus` is `external`, `slotsPending` is false and `booking.url` links to the provider. Empty court arrays and zero totals are not availability data.

Berlin’s [USC Classic filter](https://tennis.marvinaziz.de/?city=berlin&sport=padel&usc=classic) shows court offers, not classes or personal check-in balances. The map and list share `src/lib/usc.ts`. Verify each address, sport and Classic activity against [USC tennis](https://urbansportsclub.com/en/sports/tennis/berlin) and [USC padel](https://urbansportsclub.com/en/sports/padel/berlin), then check the club’s rates and claim rules. Keep future wallet credit separate from bank refunds and amounts due now. Unverified venues stay outside the filter.

- Shows live tennis and pickleball slots for San Francisco and Mountain View.
- Fetches per-court rec.us availability in the browser instead of relying on stale bulk slots (rec.us blocks server runtimes; `/api/courts` returns metadata with `slotsPending: true`).
- Adds walking and driving estimates through a server-side Mapbox proxy.
- Publishes docs, Markdown, OpenAPI, API catalog, and agent skill discovery.
- Runs on Next.js App Router and Cloudflare Workers via OpenNext.

## Venue images

The venue panel and gallery show static notes for 100 rec.us images across 34 California venues and 18 Berlin Playtomic previews. These include signs, logos and exterior views. The review date is not the capture date. A pictured lamp does not confirm night play, and a pictured court does not confirm its current condition, sport, access or availability.

`src/lib/venue-photos.ts` matches the entire provider URL, including any version. Check the image again before changing its note. Some providers can replace an image at the same URL. No notes for illustrations, failed images or unreviewed URLs. The app does not host copies of these provider images or run a model on visits.

## Berlin time finder

[Find a time](https://tennis.marvinaziz.de/?city=berlin&sport=padel&times=1) compares the lowest published indoor guest price for a full hour at or after the selected Berlin time. Split the court two or four ways. The budget is strictly below the selected limit, before add-ons and without applying any USC benefit. `src/lib/berlin-times.ts` cites the 11 rate schedules reviewed for winter 2026/27. Unverified hours, holidays and expired prices are not budget matches. Playtomic and supported eBuSy links preselect the day. Padelmia opens an external search around the requested time, without other filters.

Berlin availability stays on provider calendars. Sportcenter Wittenau rejects Worker requests. Link directly to its tennis and [paid indoor table tennis](https://tennis.marvinaziz.de/?city=berlin&sport=ping-pong&times=1) calendars. The latter uses 45-minute sessions and has no bearing on occupancy at outdoor pins.

## Berlin ping pong

[Explore the map](https://tennis.marvinaziz.de/?city=berlin&sport=ping-pong) or [download the database](https://tennis.marvinaziz.de/berlin-tables.json). The separate `public/berlin-tables.json` database is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The 2026-12-30 snapshot has 2,592 mapped features, not a census of individual tables. Buildings, shops, club offices, demolished pitches and uncertain sport tags are excluded. Street names indicate proximity, not entrances. Public requires explicit yes/permissive access; restricted includes school grounds and restricted enclosing areas. Missing tags mean unknown. A map check is not a condition inspection. Player notes link to [The Berliner](https://www.the-berliner.com/berlin/where-to-play-table-tennis-ping-pong/), not ratings. By default 501 restricted spots are hidden, including 382 on education grounds. `public=1` shows 451 explicitly public spots. `restricted=1` includes restricted spots without directions. Aerial view shows the surroundings, not access rights.

[Public grounds](https://tennis.marvinaziz.de/?city=berlin&sport=ping-pong&feature=grounds) uses Berlin’s [Grünanlagenbestand](https://daten.berlin.de/datensaetze/grunanlagenbestand-berlin-einschliesslich-der-offentlichen-spielplatze-wfs-737fd0a4) (dl-de-zero-2.0). The generator tests each pin against designated (`gewidmet`) public playgrounds and green spaces. Of 1,154 matches, 350 already have explicit public access. Blue pins mark the other 804. Land designation neither grants table access nor establishes opening hours, free entry or age rules. Never elevate private or school sites.

[Site photos](https://tennis.marvinaziz.de/?city=berlin&sport=ping-pong&feature=photos): 14 resized WebP images in `public/tables/` cover 23 map features. Fifteen have direct photo references. Eight more share reviewed group shots of the same playing areas at Carl-von-Ossietzky-Park, Bartningallee and Werftstraße. The five `Pitch_*` files by Shisma are CC0. `Spielplatz_Kirchgasse_14` by SupapleX (Wikimedia Commons) and the eight UUID files by ofr1tz / MapComplete (Panoramax) are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), including the resized versions. Each detail card links to its original. Review rights, source and attribution in `src/lib/tables.ts` before adding any photos.

The 14 photos were reviewed with GPT-6 Luna on 2026-12-31 and checked against the images. These are static, dated site observations, not live model calls or changes to OSM tags. Counts describe visible tables at the site, not available tables. `feature=net` includes 55 explicit net tags plus 19 pins with a net or solid divider visible in a site photo. An explicit missing-net tag wins. A side-on view is not proof of a missing net. Never infer access, fees, night lighting or accessibility from the images.

To refresh, download a matching [Berlin Geofabrik extract](https://download.geofabrik.de/europe/germany/berlin.html), then run `uv run scripts/berlin-tables.py /path/to/berlin-latest.osm.pbf`. The script also downloads the two city layers. For an offline rerun, append the cached Overpass JSON path and a directory with `spielplaetze.json` and `gruenanlagen.json` in EPSG:4326. Review the diff, spot checks and snapshot tests before publishing. The app fetches this file only in ping pong mode, clusters it on-device and requests directions only for a selection.

## Public Surfaces

| Surface | URL | Use |
| --- | --- | --- |
| App | [`/`](https://tennis.marvinaziz.de) | Map UI for finding courts |
| Docs | [`/docs`](https://tennis.marvinaziz.de/docs) | Human-readable guide, screenshots, prompts |
| Markdown docs | [`/docs.md`](https://tennis.marvinaziz.de/docs.md) | Text mirror for agents and tools |
| Agent guide | [`/llms.txt`](https://tennis.marvinaziz.de/llms.txt) | Compact integration starting point |
| OpenAPI | [`/openapi.json`](https://tennis.marvinaziz.de/openapi.json) | Machine-readable API contract |
| API catalog | [`/.well-known/api-catalog`](https://tennis.marvinaziz.de/.well-known/api-catalog) | RFC 9727 linkset discovery |
| Agent skills | [`/.well-known/agent-skills/index.json`](https://tennis.marvinaziz.de/.well-known/agent-skills/index.json) | Skill discovery |

The homepage and docs also support Markdown content negotiation:

```bash
curl -H 'Accept: text/markdown' https://tennis.marvinaziz.de/
curl -H 'Accept: text/markdown' https://tennis.marvinaziz.de/docs
```

## Public API

All current API routes are public and read-only.

```bash
curl 'https://tennis.marvinaziz.de/api/courts?sport=tennis&city=sf'
curl 'https://tennis.marvinaziz.de/api/courts?sport=pickleball&city=mountain-view'
curl 'https://tennis.marvinaziz.de/api/directions?origin=37.7599,-122.4148&locations=dolores:37.7599,-122.4270'
curl 'https://tennis.marvinaziz.de/api/health'
```

Supported query values:

- `city=berlin`: `sport=tennis` or `sport=padel`
- `city=sf` or `city=mountain-view`: `sport=tennis` or `sport=pickleball`
- `origin`: `lat,lng`
- `locations`: pipe-delimited `id:lat,lng` entries, capped at 50 locations

For agent or script integrations, start with
[`/llms.txt`](https://tennis.marvinaziz.de/llms.txt), then read
[`/openapi.json`](https://tennis.marvinaziz.de/openapi.json) before calling the
API.

## Stack

- Next.js 16 App Router and React 19
- Tailwind CSS v4
- Mapbox GL via `react-map-gl`
- Cloudflare Workers deployment through `@opennextjs/cloudflare`
- rec.us for court metadata and per-court availability
- Open-Meteo for best-effort slot weather

## Local Development

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Required environment variables:

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Browser | Mapbox map tiles |
| `MAPBOX_SECRET_TOKEN` | Server | Mapbox Directions proxy |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run test` | Run the Vitest test suite once |
| `npm run typecheck` | Run TypeScript without building |
| `npm run build` | Build the production Next.js app |
| `npm run cf:build` | Build the Cloudflare Worker bundle in `.open-next/` |
| `npm run cf:dev` | Run the built Worker locally with Wrangler |
| `npm run cf:deploy` | Deploy to Cloudflare Workers |

## Implementation Notes

- The rec.us bulk availability endpoint is not enough. It reports theoretical
  schedule slots, so this app fetches every site's per-court availability and
  caches the assembled response for 2 minutes.
- `/api/directions` keeps the secret Mapbox token server-side and caches travel
  estimates for 24 hours.
- `next/image` optimization is disabled because Cloudflare Workers does not
  support it in this setup.
- Rate limiting is per-isolate and in-memory. It is an abuse guard, not a
  billing or product quota.
- The app has no login, friends, favourites, private match history, D1 database,
  OAuth, or protected API surface.
