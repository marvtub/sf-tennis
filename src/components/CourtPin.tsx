"use client";

import { memo } from "react";
import { classicCourt } from "@/lib/usc";
import type { CourtLocation } from "@/types";

interface CourtPinProps {
  location: CourtLocation;
  count?: number;
  isSelected: boolean;
  onClick: () => void;
}

const STATUS_STYLES = {
  checking: { bg: "bg-slate-600", border: "border-white", icon: "…", label: "Checking availability" },
  unknown: { bg: "bg-slate-600", border: "border-white", icon: "?", label: "Check times on rec.us" },
  available: {
    bg: "bg-emerald-700",
    border: "border-white",
    icon: "✓",
    label: "Available today",
  },
  later: {
    bg: "bg-amber-600",
    border: "border-white",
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
    bg: "bg-rose-600",
    border: "border-white",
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
  const offer = classicCourt(location.id);
  const label = offer ? `USC Classic · ${offer.benefit} · ${offer.visits} visits/month` : style.label;

  return (
    <button
      onClick={onClick}
      title={`${location.name} · ${label}`}
      aria-label={`${location.name}: ${count ? `${count} court${count === 1 ? "" : "s"} · ` : ""}${label}`}
      className={`
        flex items-center justify-center
        size-8 rounded-full
        border-2 ${style.border} ${offer ? "bg-blue-800" : style.bg}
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
