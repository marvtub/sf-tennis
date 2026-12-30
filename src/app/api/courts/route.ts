import { NextRequest, NextResponse } from "next/server";
import { fetchAllCourts } from "@/lib/recus";
import {
  METADATA_CACHE_SECONDS,
  SPORT_ID_TENNIS,
  SPORT_ID_PICKLEBALL,
  CITIES,
  DEFAULT_CITY,
} from "@/lib/constants";
import { berlinVenues } from "@/lib/berlin";

/**
 * California: rec.us metadata. Berlin: external venue calendars only.
 *
 * Returns location/court METADATA only. rec.us edge-filtering blocks its
 * availability endpoints for server runtimes, so live `availableSlots` are
 * always empty here (`slotsPending: true`); browsers fetch them directly
 * from rec.us (see `@/lib/availability-client`) and merge them client-side.
 */
export async function GET(request: NextRequest) {
  try {
    const sport = request.nextUrl.searchParams.get("sport") ?? "tennis";
    const cityId = request.nextUrl.searchParams.get("city") ?? DEFAULT_CITY;
    if (!Object.hasOwn(CITIES, cityId)) {
      return NextResponse.json({ error: "Invalid 'city' parameter" }, { status: 400 });
    }
    const city = CITIES[cityId];
    const supported = city.sports.find((s) => s === sport);
    if (supported === "ping-pong") {
      return NextResponse.json({ error: "For Berlin ping pong, use /berlin-tables.json. No bookings or live slots." }, { status: 400 });
    }
    if (!supported) {
      return NextResponse.json({ error: "Invalid 'sport' parameter" }, { status: 400 });
    }

    const sportId = supported === "tennis" ? SPORT_ID_TENNIS : SPORT_ID_PICKLEBALL;
    const courts =
      cityId === "berlin"
        ? berlinVenues(supported)
        : (await fetchAllCourts(city.slug))
            .map((loc) => ({
              ...loc,
              courts: loc.courts.filter((c) => c.sportId === sportId),
            }))
            .filter((loc) => loc.courts.length > 0);

    return NextResponse.json(
      {
        courts,
        sport,
        city: cityId,
        fetchedAt: new Date().toISOString(),
        slotsPending: !city.externalBooking,
      },
      {
        headers: {
          "Cache-Control": `s-maxage=${METADATA_CACHE_SECONDS}, stale-while-revalidate=86400`,
        },
      }
    );
  } catch (error) {
    // Log full error server-side; return a generic message to clients to
    // avoid leaking upstream details (URLs, headers, stack hints).
    // Short shared cache + Retry-After dampens crawler/agent retry storms
    // without hiding the outage for long.
    console.error("Failed to fetch courts:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch court availability",
        retryAfterSeconds: 60,
      },
      {
        status: 502,
        headers: {
          "Retry-After": "60",
          "Cache-Control": "public, max-age=30, s-maxage=30",
        },
      }
    );
  }
}
