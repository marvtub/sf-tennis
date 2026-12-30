"use client";

import { memo } from "react";
import type { TravelTime } from "@/types";
import { VenueIcon } from "./VenueIcon";

interface TravelBadgeProps {
  travelTime: TravelTime | null;
  destLat: number;
  destLng: number;
  originLat: number;
  originLng: number;
}

function gmapsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number,
  mode: "walking" | "driving" | "transit"
) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=${mode}`;
}

export function TravelBadge({ travelTime, destLat, destLng, originLat, originLng }: TravelBadgeProps) {
  return (
    <div className="grid grid-cols-3 gap-2 text-[13px] font-semibold">
      {(["walking", "driving", "transit"] as const).map((mode) => {
        const minutes = mode === "transit" ? undefined : travelTime?.[mode]?.durationMinutes;
        const label = { walking: "Walk", driving: "Drive", transit: "Transit" }[mode];
        return (
          <a key={mode} href={gmapsUrl(originLat, originLng, destLat, destLng, mode)}
            target="_blank" rel="noopener noreferrer"
            aria-label={`${label} directions${minutes == null ? "" : `, ${minutes} min`}`}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#dfe8e4] text-[#125248] transition-colors hover:bg-teal-50">
            <VenueIcon name={mode} />{minutes == null ? label : `${minutes} min`}
          </a>
        );
      })}
    </div>
  );
}

/** Compact badge for map pins */
function TravelBadgeMiniInner({
  travelTime,
}: {
  travelTime: TravelTime | undefined;
}) {
  if (!travelTime?.walking) return null;
  return (
    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 bg-white/90 rounded text-[10px] font-medium text-gray-700 shadow-sm border">
      🚶 {travelTime.walking.durationMinutes}m
    </div>
  );
}

export const TravelBadgeMini = memo(TravelBadgeMiniInner, (prev, next) => {
  return (
    prev.travelTime?.walking?.durationMinutes ===
    next.travelTime?.walking?.durationMinutes
  );
});
