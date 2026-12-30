"use client";

import { useState, useEffect } from "react";
import type { CourtLocation, TravelTime } from "@/types";
import type { UserLocation } from "@/hooks/useUserLocation";

const EMPTY_TIMES = new Map<string, TravelTime>();
const CACHE_PREFIX = "sf-travel-times";
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CachedData {
  travelTimes: TravelTime[];
  cachedAt: number;
}

export function shouldCacheTravelTimesResponse(response: Response): boolean {
  return !response.headers
    .get("Cache-Control")
    ?.split(",")
    .some((directive) => directive.trim().toLowerCase() === "no-store");
}

function cacheKey(origin: UserLocation, courtIds: string): string {
  // Round to ~100m precision so tiny GPS jitter doesn't bust the cache
  const lat = origin.lat.toFixed(3);
  const lng = origin.lng.toFixed(3);
  // Include hash of court IDs so sport toggle busts cache correctly
  let hash = 0;
  for (let i = 0; i < courtIds.length; i++) {
    hash = ((hash << 5) - hash + courtIds.charCodeAt(i)) | 0;
  }
  return `${CACHE_PREFIX}:${lat},${lng}:${hash}`;
}

export function useTravelTimes(
  courts: Pick<CourtLocation, "id" | "lat" | "lng">[],
  origin: UserLocation,
  // Changes once per courts load, so Refresh retries failed directions.
  loadId = 0
): Map<string, TravelTime> {
  const [result, setResult] = useState<{ key: string; times: Map<string, TravelTime> }>();

  // Depend on stable strings, not the `courts` array. useCourts publishes the
  // array twice (slots first, weather later); an identity dependency would
  // abort the in-flight directions request and send it again.
  const locationsParam = courts.map((c) => `${c.id}:${c.lat},${c.lng}`).join("|");
  const key = cacheKey(origin, locationsParam);

  useEffect(() => {
    if (!locationsParam) return;

    const controller = new AbortController();
    let cancelled = false;

    // Check localStorage cache
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        const parsed: CachedData = JSON.parse(cached);
        if (Date.now() - parsed.cachedAt < CACHE_DURATION_MS) {
          const map = new Map(parsed.travelTimes.map((t) => [t.locationId, t]));
          setResult({ key, times: map });
          return;
        }
      }
    } catch {
      // Cache miss, continue to fetch
    }

    const originParam = `${origin.lat},${origin.lng}`;

    fetch(`/api/directions?locations=${encodeURIComponent(locationsParam)}&origin=${encodeURIComponent(originParam)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return {
          data: (await res.json()) as { travelTimes: TravelTime[] },
          shouldCache: shouldCacheTravelTimesResponse(res),
        };
      })
      .then(({ data, shouldCache }) => {
        if (cancelled) return;

        const map = new Map(data.travelTimes.map((t) => [t.locationId, t]));
        setResult({ key, times: map });

        if (!shouldCache) return;

        // Cache in localStorage
        try {
          localStorage.setItem(
            key,
            JSON.stringify({
              travelTimes: data.travelTimes,
              cachedAt: Date.now(),
            })
          );
        } catch {
          // localStorage full, ignore
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to fetch travel times:", err);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [key, locationsParam, origin.lat, origin.lng, loadId]);

  // Never label the previous origin's times as travel from the new one.
  return result?.key === key ? result.times : EMPTY_TIMES;
}
