"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { useCourts } from "@/hooks/useCourts";
import { useTravelTimes } from "@/hooks/useTravelTimes";
import { useUserLocation } from "@/hooks/useUserLocation";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TopBar } from "@/components/TopBar";
import { CityCard, LoadingSkeleton } from "@/components/LoadingSkeleton";
import { MapView } from "@/components/MapView";
import { ErrorBanner } from "@/components/ErrorBanner";
import { WebMcpBridge } from "@/components/WebMcpBridge";
import { applyFilter, getAvailableDates } from "@/lib/filter";
import { classicCourt } from "@/lib/usc";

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

  // Next updates search params asynchronously; apply the checkbox immediately.
  const [uscOnly, setUscOnly] = useState(city === "berlin" && params.get("usc") === "classic");
  function changeClassic(checked: boolean) {
    setUscOnly(checked);
    const url = new URL(window.location.href);
    if (checked) url.searchParams.set("usc", "classic");
    else url.searchParams.delete("usc");
    window.history.replaceState(null, "", url);
    setSelectedId(null);
  }

  function changeSelection(nextCity: CityId, nextSport: Sport) {
    const url = new URL(window.location.href);
    url.searchParams.set("city", nextCity);
    if (nextCity !== "berlin") url.searchParams.delete("usc");
    url.searchParams.set(
      "sport",
      CITIES[nextCity].sports.includes(nextSport) ? nextSport : "tennis"
    );
    window.history.replaceState(null, "", url);
    setSelectedId(null);
    if (city !== nextCity) {
      setLocateId(0);
      setIndoorOnly(false);
      setUscOnly(false);
      setFilter({ date: null, timeFrom: null, timeTo: null });
      setViewMode("map");
      setDetailZoom(false);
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
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [showSearch, setShowSearch] = useState(false);

  // Keep native photo and rate dialogs in charge of their own shortcuts.
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape" && !showSearch) setSelectedId(null);
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (e.repeat) return;
        setShowSearch(true);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showSearch]);

  // Derived data
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
  const availableDates = useMemo(() => getAvailableDates(rawCourts), [rawCourts]);
  const courts = useMemo(
    () => {
      if (!config.externalBooking) return applyFilter(rawCourts, filter);
      return rawCourts.filter((court) =>
        (!indoorOnly || court.booking?.setting !== "Outdoor") && (!uscOnly || classicCourt(court.id))
      );
    },
    [rawCourts, filter, config, indoorOnly, uscOnly]
  );
  const selectedCourt = courts.find((c) => c.id === selectedId) ?? null;
  // Route only where times are visible. A city overview needs no directions.
  const [detailZoom, setDetailZoom] = useState(false);
  const needAllTimes = viewMode === "list" || showSearch || (!config.externalBooking && detailZoom);
  const destinations = needAllTimes ? rawCourts : selectedCourt ? [selectedCourt] : [];
  const travelTimes = useTravelTimes(destinations, origin, loadId);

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
        {error && <ErrorBanner message={error} onRetry={refresh} />}
        {viewMode === "map" && !error && (
          <CityCard city={city} sport={sport} courts={courts} loading={loading}
            indoorOnly={indoorOnly} onIndoorChange={setIndoorOnly}
            uscOnly={uscOnly} onUscChange={changeClassic} />
        )}
        <ErrorBoundary>
          {viewMode === "map" ? (
            <MapView
              courts={courts}
              selectedId={selectedId}
              onSelectCourt={setSelectedId}
              travelTimes={travelTimes}
              mapboxToken={mapboxToken}
              onDetailZoom={setDetailZoom}
              userLocation={position}
              focusUser={!away || locateId > 0}
              locateId={locateId}
              indoorOnly={indoorOnly}
              city={city}
            />
          ) : loading && rawCourts.length === 0 ? (
            <LoadingSkeleton />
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
              uscOnly={uscOnly} onUscChange={config.externalBooking ? changeClassic : undefined}
              loading={!config.externalBooking && travelTimes.size === 0 && rawCourts.length > 0}
            />
          )}
        </ErrorBoundary>
        {selectedCourt && (
          <CourtPanel
            key={selectedCourt.id}
            location={selectedCourt}
            sport={sport}
            travelTime={travelTimes.get(selectedCourt.id) ?? null}
            onClose={() => setSelectedId(null)}
            fromCityCenter={origin.isDefault}
            originLat={origin.lat}
            originLng={origin.lng}
          />
        )}
      </div>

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
