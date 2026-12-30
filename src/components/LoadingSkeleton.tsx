import { CITIES, SPORTS, type CityId, type Sport } from "@/lib/constants";
import type { CourtLocation } from "@/types";

// A real loading state, never a timed splash. The header stays interactive.
export function LoadingSkeleton() {
  return (
    <div role="status" className="court-loading pointer-events-none absolute inset-0 z-[1] grid place-items-center">
      <div className="flex flex-col items-center gap-3 text-xs font-medium tracking-wide text-teal-900">
        <svg aria-hidden="true" viewBox="0 0 168 96" width="168" height="96" fill="none">
          <g stroke="#d8f6df" strokeWidth="1.5">
            <rect x="10" y="7" width="148" height="82" rx="4" fill="#104b43" />
            <path d="M10 18H158M10 78H158M43 18V78M125 18V78M43 48H125M84 4V92" />
          </g>
          <path d="M25 67Q66 -8 104 48T144 26" stroke="#d6fc6c" strokeDasharray="3 4" />
          <circle className="serve-ball" r="5" fill="#d6fc6c" />
        </svg>
        Loading courts…
      </div>
    </div>
  );
}

// Original single-line silhouettes: Fernsehturm, Golden Gate, Santa Cruz Mountains.
const skylines: Record<string, string> = {
  berlin: "M0 64h12V52h8v12h5V43h41v21h9V51h10v13h9l2-30a8 8 0 1 1 4 0l2 30h10V48h11v16h17M98 18V1M95 13h6M92 26h12M21 43l25-9 24 9M43 34v-6h5v6M30 46v17m8 0V46m8 0v17m8 0V46m8 0v17M0 69h140",
  sf: "M0 58h140M0 52Q16 49 31 16Q70 83 109 16Q122 49 140 52M28 66V13h6v53M106 66V13h6v53M28 23h6m-6 10h6m-6 10h6m72 0h6m-6-10h6m-6-10h6M15 44v14m29-24v24m12-13v13m14-9v9m14-13v13m12-24v24m29-14v14M2 70q7-4 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0",
  "mountain-view": "M0 62l32-32 19 18 28-29 20 20 10-9 31 31M0 69q68-40 140-3M18 45l13-5 10 5 2-4m21-6 12-4 9 5 6-5M98 63V44m-8 16 8-16 8 16zm17 3 8-17 8 17zm8 0v5M6 72h134",
};

export function CityCard({ city, sport, courts, loading, indoorOnly, onIndoorChange, uscOnly, onUscChange }: {
  city: CityId;
  sport: Sport;
  courts: CourtLocation[];
  loading: boolean;
  indoorOnly: boolean;
  onIndoorChange: (value: boolean) => void;
  uscOnly: boolean;
  onUscChange: (value: boolean) => void;
}) {
  const config = CITIES[city];
  const total = courts.reduce((sum, { booking, courts }) => sum + (booking
    ? (indoorOnly ? booking.indoorCount ?? booking.courtCount : booking.courtCount)
    : courts.length), 0);
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-[2] sm:left-5 sm:top-5">
      <section key={city} aria-label="City overview" className="city-card relative isolate w-64 max-w-[calc(100vw-84px)] overflow-hidden rounded-2xl bg-[#093c36] px-4 py-3 text-white shadow-lg sm:w-[304px] sm:px-5 sm:py-4">
        <svg className="absolute -right-1 bottom-1 -z-10 h-full w-[30%] text-[#89c5a6] max-[350px]:hidden sm:w-[35%]" viewBox="0 0 140 78" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
          <circle className="city-sun" cx="67" cy="21" r="12" fill="#d6fc6c" />
          <path className="city-line" d={skylines[city]} pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#d6fc6c]">{SPORTS[sport].label}</div>
        <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">{city === "berlin" ? config.shortLabel : config.label}</h2>
        <div role="status" className="mt-1 text-[11px] font-medium tabular-nums text-teal-50 sm:text-xs">
          {loading && !courts.length ? "Finding venues…" : `${courts.length} venue${courts.length === 1 ? "" : "s"} · ${total} ${indoorOnly ? "indoor " : ""}court${total === 1 ? "" : "s"}`}
        </div>
      </section>
      {loading && courts.length > 0 && (
        <p role="status" className="mt-2 w-fit rounded-full bg-white px-3 py-2 text-xs font-medium text-teal-950 shadow-md">Checking live times…</p>
      )}
      {config.externalBooking && (
        <div className="pointer-events-auto mt-2 flex w-fit items-center divide-x divide-slate-200 rounded-full bg-white text-xs font-semibold shadow-md">
          <label className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-teal-950">
            <input type="checkbox" className="size-4 accent-teal-900" checked={indoorOnly} onChange={(e) => onIndoorChange(e.target.checked)} />
            Indoor only
          </label>
          <label title="Show confirmed Urban Sports Club Classic court offers" className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-blue-800">
            <input type="checkbox" className="size-4 accent-blue-800" checked={uscOnly} onChange={(e) => onUscChange(e.target.checked)} />
            USC Classic
            <span aria-hidden="true" className="size-2 rounded-full bg-blue-800" />
          </label>
        </div>
      )}
    </div>
  );
}
