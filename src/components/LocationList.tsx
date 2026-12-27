"use client";

import { useState, useMemo } from "react";
import type { CourtLocation, TravelTime } from "@/types";

type SortMode = "distance" | "name";

const AVAILABILITY_LABELS: Record<CourtLocation["availabilityStatus"], string> = {
  available: "Available today",
  later: "Available later this week",
  full: "No availability this week",
  external: "Check times at venue",
};

interface LocationListProps {
  courts: CourtLocation[];
  travelTimes: Map<string, TravelTime>;
  onSelectCourt: (id: string) => void;
  selectedId: string | null;
  loading?: boolean;
  fromCityCenter?: boolean;
}

export function LocationList({
  courts,
  travelTimes,
  onSelectCourt,
  selectedId,
  loading = false,
  fromCityCenter,
}: LocationListProps) {
  const [sort, setSort] = useState<SortMode>("distance");
  const [search, setSearch] = useState("");
  const [indoorOnly, setIndoorOnly] = useState(false);
  const external = Boolean(courts[0]?.booking);

  function courtCount({ booking }: CourtLocation) {
    if (!booking) return 0;
    return indoorOnly ? booking.indoorCount ?? booking.courtCount : booking.courtCount;
  }

  const filteredAndSorted = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = courts.filter((c) => {
      if (indoorOnly && c.booking?.setting === "Outdoor") return false;
      return !q || (c.name ?? "").toLowerCase().includes(q) || (c.address ?? "").toLowerCase().includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sort === "name") {
        const aName = a.name ?? "";
        const bName = b.name ?? "";
        if (!aName) return bName ? 1 : 0;
        if (!bName) return -1;
        return aName.localeCompare(bName);
      }
      const aDist = travelTimes.get(a.id)?.walking?.durationMinutes ?? 999;
      const bDist = travelTimes.get(b.id)?.walking?.durationMinutes ?? 999;
      return aDist - bDist;
    });
  }, [courts, search, sort, travelTimes, indoorOnly]);
  const total = filteredAndSorted.reduce((sum, venue) => sum + courtCount(venue), 0);

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col bg-gray-50">
      {/* Search + Sort controls */}
      <div className="px-4 py-3 bg-white border-b border-gray-200 space-y-2">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
          >
            🔍
          </span>
          <input
            type="text"
            aria-label="Filter courts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or address"
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              <span aria-hidden="true">✕</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {loading && (
            <span className="text-xs text-gray-400 animate-pulse">Loading distances...</span>
          )}
          <span className="text-xs text-gray-500 mr-1">Sort:</span>
          <SortButton active={sort === "distance"} onClick={() => setSort("distance")}>
            <span aria-hidden="true">📍</span> Distance
          </SortButton>
          <SortButton active={sort === "name"} onClick={() => setSort("name")}>
            A–Z Name
          </SortButton>
          {external && (
            <label className="ml-auto flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
              <input type="checkbox" checked={indoorOnly} onChange={(e) => setIndoorOnly(e.target.checked)} />
              Indoor only
            </label>
          )}
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs text-gray-500">
          <strong aria-live="polite" className="text-gray-800">
            {filteredAndSorted.length} venue{filteredAndSorted.length !== 1 && "s"}
            {external && ` · ${total} ${indoorOnly ? "indoor " : ""}court${total === 1 ? "" : "s"}`}
          </strong>
          {external && <span>{fromCityCenter ? "Travel from city center" : "Travel from your location"}</span>}
        </div>
        {external && <p className="text-xs text-gray-500">Court counts are seasonal. Use Book for current times and prices.</p>}
      </div>

      {/* Court list */}
      <div className="flex-1 overflow-y-auto">
        {filteredAndSorted.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-gray-400">
            No courts match your search
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredAndSorted.map((court) => {
              const travel = travelTimes.get(court.id);
              const walkMin = travel?.walking?.durationMinutes;
              const driveMin = travel?.driving?.durationMinutes;
              const isSelected = selectedId === court.id;

              return (
                <div key={court.id} className="flex items-center bg-white">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectCourt(court.id)}
                    className={`flex-1 min-w-0 text-left px-4 py-3 transition-colors ${
                      isSelected
                        ? "bg-blue-50 border-l-4 border-l-blue-500"
                        : "bg-white hover:bg-gray-50 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Availability dot */}
                      <span
                        className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          court.booking
                            ? "bg-indigo-600"
                            : court.availabilityStatus === "available"
                              ? "bg-green-500"
                              : court.availabilityStatus === "later"
                                ? "bg-yellow-500"
                                : "bg-red-500"
                        }`}
                      >
                        <span className="sr-only">
                          {AVAILABILITY_LABELS[court.availabilityStatus]}
                        </span>
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{court.name}</span>
                        </div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">{court.address}</div>

                        {/* Stats row */}
                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-500">
                          {walkMin != null && (
                            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded">
                              <span aria-hidden="true">🚶</span> {walkMin} min
                            </span>
                          )}
                          {driveMin != null && (
                            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded">
                              <span aria-hidden="true">🚗</span> {driveMin} min
                            </span>
                          )}
                          {court.booking ? (
                            <span className="text-indigo-700">
                              {courtCount(court)} court{courtCount(court) !== 1 && "s"} · {indoorOnly ? "Indoor" : court.booking.setting}
                            </span>
                          ) : (
                            <>
                              <span
                                className={`px-1.5 py-0.5 rounded ${
                                  court.totalSlotsToday > 0
                                    ? "bg-green-50 text-green-700"
                                    : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {court.totalSlotsToday > 0
                                  ? `${court.totalSlotsToday} slots today`
                                  : `${court.totalSlotsWeek} this week`}
                              </span>
                              <span className="text-gray-400">
                                {court.courts.length} court{court.courts.length !== 1 && "s"}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                  {court.booking && (
                    <a
                      href={court.booking.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Book ${court.name} on ${court.booking.provider}`}
                      className="mr-4 rounded-lg bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                    >
                      Book ↗
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function SortButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`px-2 py-1 text-xs rounded-md transition-colors ${
        active ? "bg-blue-100 text-blue-700 font-medium" : "text-gray-500 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}
