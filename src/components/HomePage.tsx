"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useCourts } from "@/hooks/useCourts";
import { useTravelTimes } from "@/hooks/useTravelTimes";
import { useUserLocation } from "@/hooks/useUserLocation";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TopBar } from "@/components/TopBar";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorBanner } from "@/components/ErrorBanner";
import { WebMcpBridge } from "@/components/WebMcpBridge";
import { applyFilter, getAvailableDates } from "@/lib/filter";

const MapView = dynamic(() => import("@/components/MapView").then((m) => m.MapView), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
      Loading map...
    </div>
  ),
});
const LocationList = dynamic(
  () => import("@/components/LocationList").then((m) => m.LocationList),
  { ssr: false }
);
const CourtPanel = dynamic(() => import("@/components/CourtPanel").then((m) => m.CourtPanel), {
  ssr: false,
});
const CommandPalette = dynamic(
  () => import("@/components/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);
import type { AvailabilityFilter } from "@/types";
import { CITIES, DEFAULT_CITY, type Sport, type CityId } from "@/lib/constants";

export default function HomePage() {
  const params = useSearchParams();
  const requestedCity = params.get("city");
  const city = requestedCity && Object.hasOwn(CITIES, requestedCity) ? requestedCity : DEFAULT_CITY;
  const config = CITIES[city];
  const sport = config.sports.find((s) => s === params.get("sport")) ?? "tennis";

  function changeSelection(nextCity: CityId, nextSport: Sport) {
    const url = new URL(window.location.href);
    url.searchParams.set("city", nextCity);
    url.searchParams.set(
      "sport",
      CITIES[nextCity].sports.includes(nextSport) ? nextSport : "tennis"
    );
    window.history.replaceState(null, "", url);
    setSelectedId(null);
    if (city !== nextCity) {
      setFilter({ date: null, timeFrom: null, timeTo: null });
      setViewMode(CITIES[nextCity].externalBooking ? "list" : "map");
    }
  }
  const handleCityChange = (c: CityId) => changeSelection(c, sport);
  const handleSportChange = (s: Sport) => changeSelection(city, s);

  // Data hooks
  const { courts: rawCourts, fetchedAt, loadId, loading, error, refresh } = useCourts(sport, city);
  const position = useUserLocation(city);
  // A saved California position must not pull the map back across the Atlantic.
  const userLocation =
    Math.abs(position.lng - config.lng) > 2 || Math.abs(position.lat - config.lat) > 2
      ? {
          ...position,
          lat: config.lat,
          lng: config.lng,
          isDefault: true,
          status: "fallback" as const,
        }
      : position;
  const travelTimes = useTravelTimes(rawCourts, userLocation, loadId);

  // UI state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<AvailabilityFilter>({
    date: null,
    weekendOnly: false,
    timeFrom: null,
    timeTo: null,
  });
  const [viewMode, setViewMode] = useState<"map" | "list">(config.externalBooking ? "list" : "map");
  const [showSearch, setShowSearch] = useState(false);

  // ⌘K / Ctrl+K shortcut
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (e.repeat) return;
        setShowSearch(true);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Derived data
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
  const availableDates = useMemo(() => getAvailableDates(rawCourts), [rawCourts]);
  const courts = useMemo(
    () => (config.externalBooking ? rawCourts : applyFilter(rawCourts, filter)),
    [rawCourts, filter, config]
  );
  const selectedCourt = courts.find((c) => c.id === selectedId) ?? null;

  if (!mapboxToken) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold mb-4">🎾 Court Finder</h1>
          <p className="text-red-600">Missing NEXT_PUBLIC_MAPBOX_TOKEN environment variable.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex h-dvh w-full flex-col overflow-hidden">
      <WebMcpBridge />
      <TopBar
        loading={loading}
        hasData={rawCourts.length > 0}
        fetchedAt={fetchedAt}
        viewMode={viewMode}
        sport={sport}
        city={city}
        courtCount={courts.length}
        onCityChange={handleCityChange}
        onSportChange={handleSportChange}
        userLocationStatus={userLocation.status}
        onRefresh={refresh}
        onRequestLocation={() => userLocation.requestLocation({ forceFresh: true })}
        onToggleView={() => setViewMode((m) => (m === "map" ? "list" : "map"))}
        onShowSearch={() => setShowSearch(true)}
      />

      <div className="relative min-h-0 flex-1 bg-gray-50">
        {loading && rawCourts.length === 0 && !config.externalBooking && <LoadingSkeleton />}
        {error && <ErrorBanner message={error} onRetry={refresh} />}
        <ErrorBoundary>
          {viewMode === "map" ? (
            <MapView
              courts={courts}
              selectedId={selectedId}
              onSelectCourt={setSelectedId}
              travelTimes={travelTimes}
              mapboxToken={mapboxToken}
              userLocation={userLocation}
              city={city}
            />
          ) : loading && rawCourts.length === 0 ? (
            <p role="status" className="p-6 text-center text-sm text-gray-500">
              Loading venues…
            </p>
          ) : (
            <LocationList
              key={`${city}-${sport}`}
              courts={courts}
              travelTimes={travelTimes}
              onSelectCourt={setSelectedId}
              selectedId={selectedId}
              fromCityCenter={userLocation.isDefault}
              loading={!config.externalBooking && travelTimes.size === 0 && rawCourts.length > 0}
            />
          )}
        </ErrorBoundary>
      </div>

      {/* Court detail panel */}
      {selectedCourt && (
        <CourtPanel
          location={selectedCourt}
          travelTime={travelTimes.get(selectedCourt.id) ?? null}
          onClose={() => setSelectedId(null)}
          originLat={userLocation.lat}
          originLng={userLocation.lng}
        />
      )}

      {/* ⌘K Command Palette */}
      {showSearch && (
        <CommandPalette
          courts={courts}
          travelTimes={travelTimes}
          sport={sport}
          city={city}
          filter={filter}
          availableDates={availableDates}
          onSelectCourt={(id) => {
            setSelectedId(id);
          }}
          onSportChange={handleSportChange}
          onCityChange={handleCityChange}
          onFilterChange={setFilter}
          onRequestLocation={() => userLocation.requestLocation({ forceFresh: true })}
          userLocationStatus={userLocation.status}
          onClose={() => setShowSearch(false)}
        />
      )}
    </main>
  );
}
