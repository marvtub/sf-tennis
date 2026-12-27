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
      setLocateId(0);
      setIndoorOnly(false);
      setFilter({ date: null, timeFrom: null, timeTo: null });
      setViewMode(CITIES[nextCity].externalBooking ? "list" : "map");
    }
  }
  const handleCityChange = (c: CityId) => changeSelection(c, sport);
  const handleSportChange = (s: Sport) => changeSelection(city, s);

  // Data hooks
  const { courts: rawCourts, fetchedAt, loadId, loading, error, refresh } = useCourts(sport, city);
  const position = useUserLocation(city);
  // Keep the real marker even when travel should start from the selected city.
  const nearby = Object.keys(CITIES).find((id) => {
    const c = CITIES[id];
    // Approximate km is enough to distinguish nearby from a different metro.
    return Math.hypot(position.lat - c.lat, (position.lng - c.lng) * Math.cos(c.lat * Math.PI / 180)) * 111 < 25;
  });
  const away = !position.isDefault && nearby !== city;
  const origin = away ? { lat: config.lat, lng: config.lng, isDefault: true } : position;
  const travelTimes = useTravelTimes(rawCourts, origin, loadId);
  const [locateId, setLocateId] = useState(0);
  const [indoorOnly, setIndoorOnly] = useState(false);
  function locate() {
    setSelectedId(null);
    setShowSearch(false);
    setViewMode("map");
    setLocateId((id) => id + 1);
    position.requestLocation();
  }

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
    () => {
      if (!config.externalBooking) return applyFilter(rawCourts, filter);
      if (!indoorOnly) return rawCourts;
      return rawCourts.filter((court) => court.booking?.setting !== "Outdoor");
    },
    [rawCourts, filter, config, indoorOnly]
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
        userLocationStatus={position.status}
        onRefresh={refresh}
        onRequestLocation={locate}
        onToggleView={() => setViewMode((m) => (m === "map" ? "list" : "map"))}
        onShowSearch={() => setShowSearch(true)}
      />

      {position.status === "denied" || position.status === "fallback" || position.status === "unsupported" ? (
        <p role="status" className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-950">
          {position.status === "denied" ? "Location blocked. Allow location in site settings, then tap Locate."
            : position.status === "unsupported" ? "Location isn’t available in this browser."
            : `Couldn’t refresh your location. ${position.isDefault ? "Using the city center." : "Showing your last position."} Tap Locate to retry.`}
        </p>
      ) : null}
      {away && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-3 bg-blue-50 px-3 py-2 text-xs text-blue-950">
          Travel times start in {config.shortLabel}, not at your location.
          {viewMode === "map" && locateId > 0 && (
            <button className="font-semibold underline" onClick={() => setLocateId(0)}>Back to {config.shortLabel}</button>
          )}
          {nearby && <button className="font-semibold underline" onClick={() => { handleCityChange(nearby); setViewMode("map"); }}>Switch to {CITIES[nearby].shortLabel}</button>}
        </div>
      )}
      <div className="relative min-h-0 flex-1 bg-slate-50">
        {loading && rawCourts.length === 0 && !config.externalBooking && <LoadingSkeleton />}
        {error && <ErrorBanner message={error} onRetry={refresh} />}
        {config.externalBooking && viewMode === "map" && (
          <label className="absolute left-3 top-3 z-10 flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-medium text-teal-950 shadow-md">
            <input type="checkbox" className="size-4 accent-teal-900" checked={indoorOnly} onChange={(e) => setIndoorOnly(e.target.checked)} />
            Indoor only
            <span className="border-l border-slate-200 pl-2 text-slate-600">Pins show court counts</span>
          </label>
        )}
        <ErrorBoundary>
          {viewMode === "map" ? (
            <MapView
              courts={courts}
              selectedId={selectedId}
              onSelectCourt={setSelectedId}
              travelTimes={travelTimes}
              mapboxToken={mapboxToken}
              userLocation={position}
              focusUser={!away || locateId > 0}
              locateId={locateId}
              indoorOnly={indoorOnly}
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
              fromCityCenter={origin.isDefault}
              indoorOnly={indoorOnly}
              onIndoorChange={config.externalBooking ? setIndoorOnly : undefined}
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
          fromCityCenter={origin.isDefault}
          originLat={origin.lat}
          originLng={origin.lng}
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
          onRequestLocation={locate}
          userLocationStatus={away ? "fallback" : position.status}
          onClose={() => setShowSearch(false)}
        />
      )}
    </main>
  );
}
