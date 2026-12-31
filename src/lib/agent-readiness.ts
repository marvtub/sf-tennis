export const SITE_URL = "https://tennis.marvinaziz.de";
export const GITHUB_URL = "https://github.com/marvtub/sf-tennis";
export const MARVIN_URL = "https://marvinaziz.de";
export const PROJECT_URL = "https://marvinaziz.de/projects#sf-tennis-court-finder";
export const GITHUB_PROFILE_URL = "https://github.com/marvtub";
export const X_URL = "https://x.com/marvinaziz";
export const LINKEDIN_URL = "https://linkedin.com/in/marvin-aziz";
export const LAST_UPDATED = "2026-12-30";

/** Edge-friendly cache for static agent/crawler discovery documents. */
export const DISCOVERY_CACHE_CONTROL =
  "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";

export const DISCOVERY_LINK_HEADER = [
  '</llms.txt>; rel="alternate"; type="text/markdown"; title="llms.txt"',
  '</docs>; rel="help"; type="text/html"; title="Court Finder docs"',
  '</docs.md>; rel="alternate"; type="text/markdown"; title="Court Finder docs"',
  '</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/agent-skills/index.json>; rel="agent-skills"; type="application/json"',
].join(", ");

const berlinGuide = "Berlin: use /api/courts?city=berlin&sport=padel or sport=tennis. Follow booking.url for prices and times. Status external and slotsPending:false mean live availability is unknown, not full. Do not use sf_tennis_find_slots for Berlin. Add times=1 for published guest prices and provider links, not guaranteed openings. Times are local to Berlin. Use sport=ping-pong&times=1 for paid indoor table prices and the Wittenau calendar. Check openings directly with the club. Outdoor ping pong is separate: /?city=berlin&sport=ping-pong or /berlin-tables.json (© OpenStreetMap contributors, ODbL). Each spot is one map feature, not a count of physical tables. Only access:public is marked public. The grounds field identifies a designated public playground or green space, not table access. Dated site photos are not current inspections. Hide school and restricted grounds by default and never offer directions to them. Use public=1 for public only and feature=photos for reviewed photos. Missing values are unknown. No reservations, condition guarantee or occupancy data.";

export const HOME_MARKDOWN = `# Court Finder

Berlin tennis and padel booking links and live tennis and pickleball times in San Francisco and Mountain View.

Canonical site: ${SITE_URL}
Documentation: ${SITE_URL}/docs
Repository: ${GITHUB_URL}

## What this app does

- ${berlinGuide}
- Shows California court availability from rec.us using per-court availability checks run in the browser.
- Supports tennis and pickleball in San Francisco and Mountain View.
- Adds travel-time overlays from a user's location through Mapbox Directions.
- Exposes public courts, directions, and health APIs for planning workflows.

## Developer entry points

- Integration guide: ${SITE_URL}/llms.txt
- Markdown docs: ${SITE_URL}/docs.md
- OpenAPI contract: ${SITE_URL}/openapi.json
- API catalog: ${SITE_URL}/.well-known/api-catalog
- Skill discovery: ${SITE_URL}/.well-known/agent-skills/index.json

## Recommended first request

Fetch ${SITE_URL}/llms.txt, then fetch ${SITE_URL}/openapi.json if the user asks for automation or API access.
`;

export const DOCS_MARKDOWN = `# Court Finder documentation

Last updated: ${LAST_UPDATED}

Find tennis and padel venues in Berlin or live tennis and pickleball times in San Francisco and Mountain View.

## Quick links

- App: ${SITE_URL}
- Public docs: ${SITE_URL}/docs
- Integration guide: ${SITE_URL}/llms.txt
- OpenAPI: ${SITE_URL}/openapi.json
- API catalog: ${SITE_URL}/.well-known/api-catalog
- Skill discovery: ${SITE_URL}/.well-known/agent-skills/index.json
- GitHub repo: ${GITHUB_URL}
- Project page: ${PROJECT_URL}

## App workflow

1. Open the app.
2. Choose a city, then a sport.
3. Use the map or list. In Berlin, select Book for the venue calendar.
4. Enable location to compare walking and driving times.

## API workflow

Start with public read-only data. No credentials are required.

Useful public endpoints:

- GET /api/courts?sport=tennis&city=sf
- GET /api/courts?sport=pickleball&city=mountain-view
- GET /api/directions?origin=37.7599,-122.4148&locations=loc1:37.76,-122.43
- GET /api/health

${berlinGuide}

In California the courts API returns metadata only: slotsPending:true, empty availableSlots, zero slot totals and a placeholder full status. These do not mean zero openings; with metadata alone, report availability as unknown. For live slots, open the app in a real browser and use sf_tennis_find_slots when WebMCP is supported, or use the browser app. Per-court rec.us failures appear as empty slots, so empty results do not prove a court is fully booked. fetchedAt is the metadata timestamp, not a live-slot timestamp.

## Example requests

### Find courts tonight

\`\`\`text
Use Court Finder at ${SITE_URL} to find public tennis courts in San Francisco with open slots tonight. Start from ${SITE_URL}/llms.txt, use sf_tennis_find_slots in a WebMCP-enabled browser or the browser app for live slots, and summarize verified options with location names and times. If live slots are unavailable, report availability as unknown.
\`\`\`

### Plan a pickleball session

\`\`\`text
Use Court Finder at ${SITE_URL} to find pickleball availability in Mountain View this week. Use sf_tennis_find_slots in a WebMCP-enabled browser or the browser app for weekend slots, and report availability as unknown if live slots cannot be obtained. Include source URLs.
\`\`\`

### Compare nearby options

\`\`\`text
Use Court Finder at ${SITE_URL} to compare tennis courts near my location. Use ${SITE_URL}/api/courts for court metadata and ${SITE_URL}/api/directions for walking and driving estimates when coordinates are available. Live slots are filled in by the browser app; the API returns metadata with empty availableSlots and slotsPending:true.
\`\`\`

## Screenshots

- ${SITE_URL}/screenshots/map-overview.webp
- ${SITE_URL}/screenshots/court-details.webp
- ${SITE_URL}/screenshots/keyboard-search.webp

## Data notes

The rec.us bulk availability endpoint is not enough for this app because it reports theoretical schedule slots. Browsers fetch every court's per-site availability from rec.us directly (rec.us blocks server runtimes); the server caches court metadata for up to an hour.
`;

export const LLMS_TXT = `# Court Finder

> Berlin tennis and padel venues. Live public tennis and pickleball times for San Francisco and Mountain View.

Last updated: ${LAST_UPDATED}

## Canonical URLs

- App: ${SITE_URL}
- Documentation: ${SITE_URL}/docs
- Markdown docs: ${SITE_URL}/docs.md
- OpenAPI: ${SITE_URL}/openapi.json
- API catalog: ${SITE_URL}/.well-known/api-catalog
- Skill discovery: ${SITE_URL}/.well-known/agent-skills/index.json
- GitHub: ${GITHUB_URL}
- Project page: ${PROJECT_URL}

## What integrations should know

${berlinGuide}

The public API does not require authentication.

## Public API

- GET ${SITE_URL}/api/courts?sport=tennis&city=sf
- GET ${SITE_URL}/api/courts?sport=pickleball&city=sf
- GET ${SITE_URL}/api/courts?sport=tennis&city=mountain-view
- GET ${SITE_URL}/api/directions?origin=37.7599,-122.4148&locations=loc1:37.76,-122.43
- GET ${SITE_URL}/api/health

Read the machine contract at ${SITE_URL}/openapi.json before writing code against the API.

## Safe automation behavior

- In California, /api/courts returns metadata only: slotsPending:true, empty availableSlots, zero slot totals and a placeholder full status. With metadata alone, report availability as unknown, not zero or full; do not infer openings.
- Open the app in a real WebMCP-enabled browser and prefer sf_tennis_find_slots for live slots, or use the browser app. The page also exposes sf_tennis_get_courts (metadata), sf_tennis_get_directions, and sf_tennis_get_docs. HTTP courts data is not a live-slot fallback.
- Per-court rec.us failures appear as empty slots in the browser app and tool, so empty results do not prove a court is fully booked. fetchedAt is the metadata timestamp, not a live-slot timestamp.
- Prefer the docs and OpenAPI contract over scraping the client UI.
- Include source URLs in summaries so the user can verify the result.
- On HTTP 429 or 502 from /api/courts, honor Retry-After (or wait at least 60s) and do not tight-loop retries.
- Cache discovery documents (llms.txt, openapi.json, /.well-known/*) locally for the session; they change infrequently.

## High-value prompts

\`\`\`text
Find me open tennis courts in San Francisco tonight using Court Finder at ${SITE_URL}. Use the public API for court metadata, read live slots from the browser app, rank by slots today and travel time when available, and cite the API URL.
\`\`\`

\`\`\`text
Use Court Finder at ${SITE_URL} to plan a weekend pickleball session in Mountain View. Return the best time windows and courts, then tell me what data was unavailable.
\`\`\`

\`\`\`text
Use Court Finder at ${SITE_URL} to compare tennis courts near my location. Use the courts API for metadata, sf_tennis_find_slots in a WebMCP-enabled browser or the browser app for live slots, and the directions API for travel estimates when coordinates are available. Report availability as unknown if live slots cannot be obtained.
\`\`\`

## Implementation notes for code integrations

- Framework: Next.js App Router on Cloudflare Workers via OpenNext.
- Map: Mapbox GL through react-map-gl.
- Source of truth for California availability: per-court rec.us availability fetched in the browser, not the stale bulk endpoint alone. /api/courts returns metadata with slotsPending:true and empty availableSlots.
`;

export const SKILL_MD = `---
name: sf-tennis
description: Use Court Finder for Berlin tennis and padel bookings or California tennis and pickleball times.
---

# Court Finder

${berlinGuide}

## Start here

1. Read ${SITE_URL}/llms.txt for the current integration guide.
2. Read ${SITE_URL}/openapi.json before calling any endpoint.
3. Public endpoints require no authentication; the courts endpoint supplies metadata, not live slots.

## Public availability workflow (California)

1. Pick the sport: tennis or pickleball.
2. Pick the city: sf or mountain-view.
3. Call /api/courts?sport=<sport>&city=<city> for court metadata (availableSlots is empty server-side; slotsPending:true).
4. For live slots, open ${SITE_URL} in a real WebMCP-enabled browser and prefer sf_tennis_find_slots, or use the browser app. The page also exposes sf_tennis_get_courts (metadata), sf_tennis_get_directions, and sf_tennis_get_docs.
5. With metadata alone, report availability as unknown: empty availableSlots, zero totals and placeholder full status do not mean zero openings. Per-court rec.us failures appear as empty slots even in the browser app and tool, so empty results do not prove a court is fully booked.
6. Include location names and court numbers where available, and slot times only when obtained from the browser app or tool. fetchedAt is the metadata timestamp, not a live-slot timestamp.

## Common prompts

- "Find open tennis courts near me tonight."
- "Plan a pickleball session in Mountain View this weekend."
- "Compare tennis courts near my location."
`;

export async function sha256Digest(content: string): Promise<string> {
  const bytes = new TextEncoder().encode(content);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return `sha256:${Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}
