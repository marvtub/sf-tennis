"use client";

import { useId, useRef } from "react";
import type { Sport } from "@/lib/constants";
import type { CourtLocation, TravelTime } from "@/types";
import { SlotGrid } from "./SlotGrid";
import { TravelBadge } from "./TravelBadge";
import { VenueCover } from "./VenueCover";
import { VenueIcon } from "./VenueIcon";
import { ClassicDetails } from "./ClassicDetails";

interface CourtPanelProps {
  location: CourtLocation;
  sport?: Sport;
  travelTime: TravelTime | null;
  onClose: () => void;
  fromCityCenter?: boolean;
  originLat: number;
  originLng: number;
}

// Tennisfreunde's published indoor season, Berlin local time. No live slots implied.
// https://tennisfreunde.berlin/#belegung (checked 2026-12-30)
export function hasWinterRates(id: string, now: number) {
  return id === "berlin-tennisfreunde" && now >= Date.parse("2026-11-09T00:00:00+01:00")
    && now < Date.parse("2027-04-12T00:00:00+02:00");
}

function WinterRates() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="shrink-0">
      <div className="text-[19px] font-bold tracking-tight">€33–40 <span className="text-xs font-normal text-[#5e706c]">/ hour</span></div>
      <button onClick={() => dialog.current?.showModal()} className="flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline" aria-haspopup="dialog">
        View rates <VenueIcon name="right" size={13} />
      </button>
      <dialog ref={dialog} aria-label="Winter guest rates" className="m-auto w-[min(92vw,400px)] rounded-3xl bg-white p-6 text-[#112f2b] backdrop:bg-black/50">
        <button aria-label="Close rates" className="absolute top-3 right-3 rounded-full bg-[#f2f6f4] p-2.5" onClick={() => dialog.current?.close()}><VenueIcon name="close" /></button>
        <h3 className="pr-6 text-xl font-bold tracking-tight">Winter guest rates</h3>
        <p className="my-4 text-[#536b64]">One court for one hour, up to four people. Berlin time, daily through April 11, 2027.</p>
        <dl className="divide-y divide-[#e4e9e6]">
          {[["07:00–09:00", 40], ["09:00–16:00", 33], ["16:00–21:00", 40], ["21:00–22:00", 33]].map(([time, price]) => (
            <div key={time} className="flex justify-between py-3 tabular-nums"><dt>{time}</dt><dd className="font-semibold">€{price}</dd></div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-[#536b64]">These are <a href="https://tennisfreunde.berlin/#belegung" target="_blank" rel="noopener noreferrer" className="underline">published prices</a>, not available slots. Confirm the price on eBuSy.</p>
      </dialog>
    </div>
  );
}

function CourtSummary({ location }: { location: CourtLocation }) {
  const { booking, courts, availabilityStatus, totalSlotsToday, totalSlotsWeek } = location;
  const count = booking?.courtCount ?? courts.length;
  const countLabel = booking?.indoorCount != null
    ? `${booking.indoorCount} indoor, ${count - booking.indoorCount} outdoor`
    : `${count} ${booking ? `${booking.setting.toLowerCase()} ` : ""}court${count === 1 ? "" : "s"}`;
  return (
    <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12.5px] font-semibold">
      <span className="flex items-center gap-1.5 rounded-lg bg-[#f2f6f4] px-2.5 py-1.5"><VenueIcon name="court" size={16} />{countLabel}</span>
      {booking ? (
        <span className="flex items-center gap-1.5 rounded-lg bg-[#e8f4e7] px-2.5 py-1.5 text-[#28633e]">
          <VenueIcon name="guest" size={16} />{booking.appRequired ? "App required" : "Guests welcome"}
        </span>
      ) : availabilityStatus === "checking" || availabilityStatus === "unknown" ? (
        <p role="status" className="text-[#536b64]">{availabilityStatus === "checking" ? "Checking live times…" : "Couldn’t load all times. Check the calendar on rec.us."}</p>
      ) : (
        <span className="rounded-lg bg-[#e8f4e7] px-2.5 py-1.5 text-[#28633e]">{totalSlotsToday} today · {totalSlotsWeek} this week</span>
      )}
    </div>
  );
}

function VenueFacts({ location, winter }: { location: CourtLocation; winter: boolean }) {
  const { hoursOfOperation, accessInfo, gettingThereInfo } = location;
  if (!winter && !hoursOfOperation && !accessInfo && !gettingThereInfo) return null;
  return (
    <div className="grid gap-3 border-t border-[#e4e9e6] py-4 text-[13px] leading-[1.45] [&_svg]:mt-0.5 [&_svg]:text-[#125248]">
      {winter ? <>
        <div className="flex gap-3"><VenueIcon name="clock" /><div><strong>Daily, 07:00–22:00</strong><p className="mt-0.5 text-[#5e706c]">Winter season through April 11, 2027</p></div></div>
        <div className="flex gap-3"><VenueIcon name="door" /><div><strong>Entry code by email</strong><p className="mt-0.5 text-[#5e706c]">Enter from An der Kieler Brücke.</p></div></div>
      </> : <>
        {hoursOfOperation && <div className="flex gap-3"><VenueIcon name="clock" /><p><strong>Hours:</strong> {hoursOfOperation}</p></div>}
        {gettingThereInfo && <div className="flex gap-3"><VenueIcon name="pin" /><p><strong>Getting there:</strong> {gettingThereInfo}</p></div>}
        {accessInfo && <div className="flex gap-3"><VenueIcon name="door" /><p><strong>Access:</strong> {accessInfo}</p></div>}
      </>}
    </div>
  );
}

export function CourtPanel({ location, sport = "tennis", travelTime, onClose, fromCityCenter, originLat, originLng }: CourtPanelProps) {
  const titleId = useId();
  const { booking, availabilityStatus } = location;
  const winter = hasWinterRates(location.id, Date.now());
  const showSlots = !booking && availabilityStatus !== "checking" && availabilityStatus !== "unknown";

  return (
    <section aria-labelledby={titleId}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[88%] flex-col overflow-hidden rounded-t-[22px] bg-white text-sm text-[#112f2b] shadow-[0_16px_55px_#0a28252e,0_2px_8px_#091c191a] md:inset-auto md:top-5 md:right-5 md:max-h-[calc(100%-40px)] md:w-[407px] md:rounded-[22px] motion-safe:animate-[arrive_230ms_ease-out]">
      <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white text-[#123832] shadow-sm hover:bg-teal-50 md:size-9">
        <VenueIcon name="close" />
      </button>
      <div className="min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        <VenueCover location={location} sport={sport} />
        <div className="px-5 md:px-[23px]">
          <div className="py-4 md:py-[18px]">
            <h2 id={titleId} className="text-[23px] leading-[1.13] font-bold tracking-[-0.04em] text-balance md:text-[25px]">{location.name}</h2>
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-[#5e706c]"><VenueIcon name="pin" size={15} />{location.address}</p>
            <CourtSummary location={location} />
          </div>
          {booking && <ClassicDetails id={location.id} />}
          {booking ? <VenueFacts location={location} winter={winter} /> : (
            (location.hoursOfOperation || location.accessInfo || location.gettingThereInfo) && (
              <details className="border-t border-[#e4e9e6]">
                <summary className="cursor-pointer py-3 text-[13px] font-semibold">Venue details</summary>
                <VenueFacts location={location} winter={false} />
              </details>
            )
          )}
          <div className="border-t border-[#e4e9e6] py-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-semibold">Getting there</h3>
              <span className="text-xs text-[#5e706c]">{fromCityCenter ? "From city center" : "From your location"}</span>
            </div>
            <TravelBadge travelTime={travelTime} destLat={location.lat} destLng={location.lng} originLat={originLat} originLng={originLng} />
          </div>
          {showSlots && (
            <div className="border-t border-[#e4e9e6] py-4">
              <h3 className="mb-3 font-semibold">Available Slots</h3>
              {location.incomplete && <p className="mb-3 text-[13px] text-[#536b64]">Some courts didn’t load. Check rec.us for all times.</p>}
              <SlotGrid courts={location.courts} />
            </div>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 border-t border-[#e4e9e6] px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] md:gap-5 md:px-[23px] md:pb-5">
        {winter && <WinterRates />}
        <a href={booking?.url ?? `https://www.rec.us/locations/${location.id}?tab=calendar`}
          target="_blank" rel="noopener noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center rounded-[13px] bg-[#103f36] px-2 text-center font-semibold text-white transition-colors hover:bg-teal-800">
          {booking ? `Book on ${booking.provider} ↗` : "Open calendar on rec.us ↗"}
        </a>
      </div>
    </section>
  );
}
