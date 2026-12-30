import { useState } from "react";
import type { UserLocation } from "@/hooks/useUserLocation";
import type { CourtLocation } from "@/types";
import { classicCourt } from "@/lib/usc";
import { distanceLabel, metres } from "@/lib/nearby";
import { VenueIcon } from "./VenueIcon";

// Drawn from the regular price examples and sources in usc.ts, before benefits.
const guestPrices: Record<string, string> = {
  "berlin-wittenau": "€28–34 / court · 1 hr",
  "berlin-pdlx": "€6–11 each · 4 players · 1 hr",
  "berlin-pbc": "€9–11 each · 4 players · 1 hr",
  "berlin-4padel": "From €13.87 each · 90 min",
  "berlin-padelbros": "From €8 each · 1 hr",
};

export function NearbyBooking({ courts, origin, select }: {
  courts: CourtLocation[]; origin: UserLocation; select: (id: string) => void;
}) {
  const [offset, setOffset] = useState(0);
  const sorted = courts.map(c => ({ c, m: metres(origin, c) })).sort((a, b) => a.m - b.m);
  if (!sorted.length) return null;
  const index = offset % sorted.length;
  const { c, m } = sorted[index];
  const offer = classicCourt(c.id);
  if (!c.booking) return null;
  return <section aria-label="Nearby booking" className="shrink-0 border-t border-slate-200 bg-white px-3 py-2 pb-[max(8px,env(safe-area-inset-bottom))] text-teal-950">
    <div className="mx-auto flex max-w-3xl items-center gap-2 sm:gap-4">
      <button onClick={() => select(c.id)} className="min-w-0 flex-1 text-left" aria-live="polite">
        <p className="text-[11px] font-medium text-slate-600">{index + 1}/{sorted.length} · {distanceLabel(m)} direct from {origin.isDefault ? "city center" : "you"}</p>
        <p className="truncate text-[15px] font-bold">{c.name} <span className="text-xs font-medium text-teal-700">Details ›</span></p>
        <div className="flex flex-wrap gap-x-3 text-xs">
          <span>{guestPrices[c.id] ?? c.booking.setting}</span>
          {offer && <span className="font-semibold text-blue-800">Classic · {offer.benefit}</span>}
        </div>
      </button>
      {sorted.length > 1 && <div className="flex shrink-0">
        <button aria-label="Previous venue" onClick={() => setOffset((index + sorted.length - 1) % sorted.length)} className="grid size-10 rotate-180 place-items-center rounded-full hover:bg-slate-100"><VenueIcon name="right" /></button>
        <button aria-label="Next closest venue" onClick={() => setOffset(index + 1)} className="grid size-10 place-items-center rounded-full hover:bg-slate-100"><VenueIcon name="right" /></button>
      </div>}
      <a href={c.booking.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${c.name} booking on ${c.booking.provider}`} className="shrink-0 rounded-xl bg-teal-950 px-3 py-3 text-sm font-semibold text-white hover:bg-teal-800">
        {c.booking.appRequired ? "App ↗" : "Book ↗"}
      </a>
    </div>
  </section>;
}
