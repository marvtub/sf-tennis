"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { CourtLocation } from "@/types";
import type { Sport, CityId } from "@/lib/constants";
import { berlinVenues } from "@/lib/berlin";
import { fetchCourtsAvailability, availabilityWindow, attachAvailability } from "@/lib/availability-client";
import { enrichCourtsWithWeatherClient } from "@/lib/weather-client";

interface CourtsData {
  courts: CourtLocation[];
  fetchedAt: string | null;
  loadId: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const empty = { courts: [], fetchedAt: null, loadId: 0, loading: true, error: null };

export function useCourts(sport: Sport = "tennis", city: CityId = "sf"): CourtsData {
  // The Berlin directory is the same small, static dataset served by /api/courts.
  // No round trip or empty frame on each switch between tennis and padel.
  const berlin = useMemo(() => city === "berlin" ? berlinVenues(sport) : null, [city, sport]);
  const key = `${city}:${sport}`;
  const [data, setData] = useState<Omit<CourtsData, "refresh"> & { key: string }>({ ...empty, key });
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  const sequence = useRef(0);

  useEffect(() => {
    if (berlin) {
      setData({ ...empty, key });
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    const loadId = ++sequence.current;
    setData((prev) => ({ ...(prev.key === key ? prev : empty), key, loading: true, error: null }));

    async function load() {
      const res = await fetch(`/api/courts?sport=${sport}&city=${city}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { courts, fetchedAt }: { courts: CourtLocation[]; fetchedAt: string } = await res.json();
      if (signal.aborted) return;

      // Pins can already be explored while the individual calendars load.
      // On refresh, keep the last successful result until its replacement arrives.
      setData((prev) => prev.courts.length ? prev : {
        key, fetchedAt, loadId, loading: true, error: null,
        courts: courts.map((loc) => ({ ...loc, availabilityStatus: "checking" as const })),
      });
      const ids = courts.flatMap((loc) => loc.courts.map((court) => court.id));
      const { startDate, endDate } = availabilityWindow();
      const slots = await fetchCourtsAvailability(ids, startDate, endDate, signal);
      if (signal.aborted) return;
      const withSlots = attachAvailability(courts, slots, startDate);
      const result = { key, fetchedAt, loadId, loading: false, error: null, courts: withSlots };
      setData(result);
      const withWeather = await enrichCourtsWithWeatherClient(withSlots, signal);
      if (!signal.aborted) setData({ ...result, courts: withWeather });
    }
    load().catch((err) => {
      if (!signal.aborted) setData((prev) => ({
        ...prev, loading: false, error: err instanceof Error ? err.message : "Failed to load courts",
      }));
    });
    return () => controller.abort();
  }, [berlin, city, sport, key, revision]);

  if (berlin) return { ...empty, courts: berlin, loading: false, refresh };
  return { ...(data.key === key ? data : empty), refresh };
}
