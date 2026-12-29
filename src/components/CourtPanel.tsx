"use client";

import { useId } from "react";
import type { CourtLocation, TravelTime } from "@/types";
import { SlotGrid } from "./SlotGrid";
import { TravelBadge } from "./TravelBadge";

interface CourtPanelProps {
  location: CourtLocation;
  travelTime: TravelTime | null;
  onClose: () => void;
  fromCityCenter?: boolean;
  originLat: number;
  originLng: number;
}

export function CourtPanel({
  location,
  travelTime,
  onClose,
  fromCityCenter,
  originLat,
  originLng,
}: CourtPanelProps) {
  const titleId = useId();
  const { booking, availabilityStatus } = location;
  const pending = availabilityStatus === "checking" || availabilityStatus === "unknown";

  return (
    <div
      role="region"
      aria-labelledby={titleId}
      className="fixed bottom-0 left-0 right-0 z-20 max-h-[70vh] overflow-y-auto bg-white rounded-t-2xl shadow-2xl border-t sm:fixed sm:left-auto sm:top-[88px] sm:bottom-0 sm:right-0 sm:w-[420px] sm:max-h-none sm:rounded-none sm:rounded-l-2xl sm:border-l sm:border-t-0"
    >
      {/* Header */}
      <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-start justify-between z-10">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="text-lg font-bold truncate">
              {location.name}
            </h2>
          </div>
          <p className="text-sm text-gray-500">{location.address}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-2 p-2 hover:bg-gray-100 rounded-full text-gray-400 flex-shrink-0"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Quick stats + travel */}
      <div className="px-4 py-3 border-b">
        {booking ? (
          <p className="text-sm mb-2">
            <strong>{booking.courtCount} courts · {booking.indoorCount ? `${booking.indoorCount} indoor, ${booking.courtCount - booking.indoorCount} outdoor` : booking.setting}</strong>
            <br />Check times and prices on {booking.provider}.
          </p>
        ) : pending ? (
          <p role="status" className="mb-2 text-sm text-slate-600">
            {availabilityStatus === "checking" ? "Checking live times…" : "Couldn’t load all times. Check the calendar on rec.us."}
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 text-center text-sm mb-3">
            <div>
              <div className="font-bold text-lg">{location.courts.length}</div>
              <div className="text-gray-500">Courts</div>
            </div>
            <div>
              <div className="font-bold text-lg text-green-600">{location.totalSlotsToday}</div>
              <div className="text-gray-500">Today</div>
            </div>
            <div>
              <div className="font-bold text-lg">{location.totalSlotsWeek}</div>
              <div className="text-gray-500">This week</div>
            </div>
          </div>
        )}
        {travelTime && <p className="mb-1.5 text-xs text-slate-600">{fromCityCenter ? "From city center" : "From your location"}</p>}
        {travelTime && (
          <TravelBadge
            travelTime={travelTime}
            destLat={location.lat}
            destLng={location.lng}
            originLat={originLat}
            originLng={originLng}
          />
        )}
      </div>

      {/* Info */}
      <div className="px-4 py-3 border-b space-y-1.5 text-sm">
        {location.hoursOfOperation && (
          <p>
            <span className="text-gray-500">Hours:</span> {location.hoursOfOperation}
          </p>
        )}
        {location.gettingThereInfo && (
          <p>
            <span className="text-gray-500">Getting there:</span> {location.gettingThereInfo}
          </p>
        )}
        {location.accessInfo && (
          <p>
            <span className="text-gray-500">Access:</span> {location.accessInfo}
          </p>
        )}
      </div>

      {!booking && !pending && (
        <div className="px-4 py-3 border-b">
          {location.incomplete && <p className="text-sm text-slate-600">Some courts didn’t load. Check rec.us for all times.</p>}
          <h3 className="font-semibold mb-2">Available Slots</h3>
          <SlotGrid courts={location.courts} />
        </div>
      )}

      {/* Booking link */}
      <div className="px-4 py-3">
        <a
          href={booking?.url ?? `https://www.rec.us/locations/${location.id}?tab=calendar`}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded-xl bg-teal-950 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-teal-800"
        >
          {booking ? `Book on ${booking.provider} ↗` : "Open calendar on rec.us →"}
        </a>
      </div>
    </div>
  );
}
