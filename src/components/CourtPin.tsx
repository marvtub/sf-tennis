"use client";

import { memo } from "react";
import type { CourtLocation } from "@/types";

interface CourtPinProps {
  location: CourtLocation;
  count?: number;
  isSelected: boolean;
  onClick: () => void;
}

const STATUS_STYLES = {
  available: {
    bg: "bg-green-500",
    border: "border-green-700",
    icon: "✓",
    label: "Available today",
  },
  later: {
    bg: "bg-yellow-500",
    border: "border-yellow-700",
    icon: "●",
    label: "Available later this week",
  },
  external: {
    bg: "bg-teal-900",
    border: "border-white",
    icon: "↗",
    label: "Check times at venue",
  },
  full: {
    bg: "bg-red-500",
    border: "border-red-700",
    icon: "✕",
    label: "Fully booked",
  },
} as const;

function CourtPinInner({
  location,
  count,
  isSelected,
  onClick,
}: CourtPinProps) {
  const style = STATUS_STYLES[location.availabilityStatus];

  return (
    <button
      onClick={onClick}
      aria-label={`${location.name}: ${count ? `${count} court${count === 1 ? "" : "s"} · ` : ""}${style.label}`}
      className={`
        flex items-center justify-center
        ${location.booking ? "size-8" : "w-11 h-11"} rounded-full
        border-2 ${style.border} ${style.bg}
        text-white font-bold text-sm
        shadow-lg cursor-pointer
        transition-transform duration-150
        hover:scale-110
        ${isSelected ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-transparent" : ""}
      `}
    >
      <span aria-hidden="true">{count ?? style.icon}</span>
    </button>
  );
}

// Memoized so unchanged markers don't re-render when parent state changes
export const CourtPin = memo(CourtPinInner, (prev, next) => {
  return (
    prev.location.id === next.location.id &&
    prev.location.name === next.location.name &&
    prev.location.availabilityStatus === next.location.availabilityStatus &&
    prev.count === next.count &&
    prev.isSelected === next.isSelected &&
    prev.onClick === next.onClick
  );
});

export function HomePin() {
  return (
    <div role="img" aria-label="Your location" className="grid size-10 place-items-center rounded-full bg-blue-500/25 ring-1 ring-blue-500/40">
      <span className="size-5 rounded-full border-[3px] border-white bg-blue-600 shadow-md" />
    </div>
  );
}
