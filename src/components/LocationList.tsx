"use client";

import { useState, useMemo } from "react";
import type { CourtLocation, TravelTime } from "@/types";
import { classicCourt } from "@/lib/usc";

type SortMode = "distance" | "name";

const AVAILABILITY_LABELS: Record<CourtLocation["availabilityStatus"], string> = {
  checking: "Checking live times…",
  unknown: "Check times on rec.us",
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
  indoorOnly?: boolean;
  onIndoorChange?: (checked: boolean) => void;
  uscOnly?: boolean;
  onUscChange?: (checked: boolean) => void;
}

export function LocationList({
  courts,
  travelTimes,
  onSelectCourt,
  selectedId,
  loading = false,
  fromCityCenter,
  indoorOnly = false,
  onIndoorChange,
  uscOnly = false,
  onUscChange,
}: LocationListProps) {
  const [sort, setSort] = useState<SortMode>("distance");
  const [search, setSearch] = useState("");
  const external = Boolean(onIndoorChange || courts[0]?.booking);

  function courtCount({ booking }: CourtLocation) {
    if (!booking) return 0;
    return indoorOnly ? booking.indoorCount ?? booking.courtCount : booking.courtCount;
  }

  const filteredAndSorted = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = courts.filter((c) => {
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
      const aDist = travelTimes.get(a.id)?.walking?.distanceMeters ?? Infinity;
      const bDist = travelTimes.get(b.id)?.walking?.distanceMeters ?? Infinity;
      return aDist - bDist;
    });
  }, [courts, search, sort, travelTimes]);
  const total = filteredAndSorted.reduce((sum, venue) => sum + courtCount(venue), 0);

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col bg-white sm:border-x sm:border-slate-200">
      <div className="space-y-2 border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          </span>
          <input
            type="text"
            aria-label="Filter courts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or address"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-base outline-none focus:bg-white focus:ring-2 focus:ring-teal-700 sm:text-sm"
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
          <SortButton active={sort === "distance"} onClick={() => setSort("distance")}>
            Distance
          </SortButton>
          <SortButton active={sort === "name"} onClick={() => setSort("name")}>
            A–Z Name
          </SortButton>
          {external && (
            <div className="flex items-center gap-4 text-xs font-semibold sm:ml-auto">
              <label className="flex cursor-pointer items-center gap-1.5 py-2 text-teal-950">
                <input type="checkbox" className="size-4 accent-teal-900" checked={indoorOnly} onChange={(e) => onIndoorChange?.(e.target.checked)} />
                Indoor only
              </label>
              {onUscChange && (
                <label className="flex cursor-pointer items-center gap-1.5 py-2 text-blue-800">
                  <input type="checkbox" className="size-4 accent-blue-800" checked={uscOnly} onChange={(e) => onUscChange(e.target.checked)} />
                  USC Classic
                </label>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs text-gray-500">
          <strong aria-live="polite" className="text-sm text-teal-950">
            {filteredAndSorted.length} venue{filteredAndSorted.length !== 1 && "s"}
            {external && ` · ${total} ${indoorOnly ? "indoor " : ""}court${total === 1 ? "" : "s"}`}
          </strong>
          <span>{fromCityCenter ? "From city center" : "From your location"}</span>
        </div>
        {external && <p className="text-xs text-slate-600">{uscOnly
          ? "Urban Sports Club Classic · 1 check-in/day. Tap a venue for costs and check-in steps."
          : "Seasonal courts. Check times and prices with each venue."}</p>}
      </div>

      {/* Court list */}
      <div className="flex-1 overflow-y-auto">
        {filteredAndSorted.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-gray-400">
            No courts match your search
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAndSorted.map((court) => {
              const offer = classicCourt(court.id);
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
                    className={`min-w-0 flex-1 border-l-4 py-4 pl-3 pr-2 text-left transition-colors sm:pl-5 ${
                      isSelected
                        ? "border-l-teal-700 bg-teal-50"
                        : "border-l-transparent hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Availability dot */}
                      <span
                        className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          court.booking
                            ? "sr-only"
                            : court.availabilityStatus === "available"
                              ? "bg-green-500"
                              : court.availabilityStatus === "later"
                                ? "bg-yellow-500"
                                : court.availabilityStatus === "full" ? "bg-red-500" : "bg-slate-400"
                        }`}
                      >
                        <span className="sr-only">
                          {AVAILABILITY_LABELS[court.availabilityStatus]}
                        </span>
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-semibold leading-5 text-slate-950">{court.name}</span>
                        </div>
                        <div className="text-xs text-gray-500 truncate mt-0.5">{court.address}</div>

                        {/* Stats row */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                          {walkMin != null && <span>{walkMin} min walk</span>}
                          {driveMin != null && <span>{driveMin} min drive</span>}
                          {court.booking ? (
                            <span className="font-medium text-teal-800">
                              {courtCount(court)} court{courtCount(court) !== 1 && "s"} · {indoorOnly ? "Indoor" : court.booking.setting}
                            </span>
                          ) : court.availabilityStatus === "checking" || court.availabilityStatus === "unknown" ? (
                            <span>{AVAILABILITY_LABELS[court.availabilityStatus]}</span>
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
                        {offer && <div className="mt-2 text-xs font-semibold text-blue-800">
                          USC Classic · {offer.benefit} · {offer.visits}/month
                        </div>}
                      </div>
                    </div>
                  </button>
                  {court.booking && (
                    <a
                      href={court.booking.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Book ${court.name} on ${court.booking.provider}${court.booking.appRequired ? " (app required)" : ""}`}
                      className="mr-4 rounded-xl bg-teal-50 px-3 py-3 text-sm font-semibold text-teal-900 hover:bg-teal-100 sm:mr-6"
                    >
                      {court.booking.appRequired ? "App ↗" : "Book ↗"}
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
      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
        active ? "bg-teal-900 text-white" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {children}
    </button>
  );
}
