"use client";

import { useEffect, useRef, useState } from "react";
import { berlinClock, calendarLink, dayAfter, priceWindow, tableCalendar } from "@/lib/berlin-times";
import { classicCourt } from "@/lib/usc";
import { distanceLabel, metres } from "@/lib/nearby";
import { SPORTS, type Sport } from "@/lib/constants";
import type { UserLocation } from "@/hooks/useUserLocation";
import type { CourtLocation } from "@/types";
import { VenueIcon } from "./VenueIcon";

type Props = {
  sport: Sport;
  courts: CourtLocation[];
  origin: UserLocation;
  indoor: boolean;
  classic: boolean;
  onIndoor: (checked: boolean) => void;
  onClassic: (checked: boolean) => void;
  onSelect: (id: string) => void;
  close: () => void;
};

const clockLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const euro = (value: number) => `€${value.toFixed(2).replace(/\.00$/, "")}`;
const control = "mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-sm text-teal-950";
const link = "inline-flex min-h-10 shrink-0 items-center rounded-xl bg-teal-950 px-3 text-xs font-semibold text-white hover:bg-teal-800";

const surface: Record<string, string> = {
  "berlin-siemensstadt": "Indoor dome", "berlin-spok": "Indoor carpet", "berlin-rot-weiss": "Fixed hall",
  "berlin-ostkreuz": "Indoor doubles", "berlin-pdlx": "Indoor doubles", "berlin-tcw": "Indoor · online price",
};

function IndoorTables() {
  return <div className="space-y-4 p-5 text-sm">
    <section className="space-y-3 rounded-2xl bg-teal-50 p-4">
      <h3 className="font-bold">Sportcenter Wittenau</h3>
      <p>Wittenauer Straße 82–86 · 45 minutes · up to 4 players</p>
      <p><strong>€14 per table</strong> on weekdays from 08:30 to 16:45.<br />
        <strong>€16 per table</strong> on weekday evenings from 17:30, weekends and holidays.</p>
      <p className="text-xs">That’s €7–8 each for two, or €3.50–4 each for four. Equipment costs extra.</p>
      <a href={tableCalendar} target="_blank" rel="noreferrer" className={link}>Check table times ↗</a>
    </section>
    <p className="text-xs leading-5 text-slate-600">These are paid indoor tables, not outdoor map spots. Check availability on the club calendar. <a className="underline" href="https://sportcenter-wittenau.de/tischtennis/" target="_blank" rel="noreferrer">Club prices ↗</a></p>
  </div>;
}

export function TimeFinder({ sport, courts, origin, indoor, classic, onIndoor, onClassic, onSelect, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const ping = sport === "ping-pong";
  const padel = sport === "padel";
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const { day: today, time } = berlinClock(now);
  const [chosenDay, setDay] = useState(today);
  const day = chosenDay < today ? today : chosenDay;
  const [hour, setHour] = useState(18);
  const [players, setPlayers] = useState(padel ? 4 : 2);
  const [under, setUnder] = useState<number | null>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const start = day === today ? Math.max(hour, Number(time.slice(0, 2)) + 1) : hour;
  const rows = courts.map(court => ({ court, distance: metres(origin, court),
    rate: priceWindow(court.id, day, start, players, under),
  })).sort((a, b) => (a.rate?.each ?? Infinity) - (b.rate?.each ?? Infinity) || a.distance - b.distance);
  const priced = rows.filter(row => row.rate);
  const unknown = rows.filter(row => row.rate === undefined);
  const padelSearch = `https://padelmia.com/en/berlin/berlin?date=${day}&time=at-${clockLabel(start)}`;
  function result({ court, distance, rate }: typeof rows[number]) {
    const booking = court.booking!;
    const href = calendarLink(booking, day);
    const offer = classicCourt(court.id);
    const setting = rate && (surface[court.id] ?? (padel ? `Indoor ${players === 2 ? "singles" : "doubles"}` : undefined));
    return <div key={court.id} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0">
      <button onClick={() => onSelect(court.id)} className="min-w-0 flex-1 text-left text-[13px]">
        <strong className="block text-sm">{court.name} ›</strong>
        {rate && <span className="block font-semibold text-teal-800">{court.id === "berlin-pbc" && "From "}{euro(rate.each)} each at {clockLabel(rate.hour)} · {euro(rate.each * players)} court</span>}
        <span className="block text-xs text-slate-600">{setting || booking.setting} · {distanceLabel(distance)} from {origin.isDefault ? "center" : "you"}</span>
        {offer && <span className="text-xs font-semibold text-blue-800">Classic · {offer.benefit}</span>}
      </button>
      <a className={link} aria-label={`Check ${court.name}`} href={href} rel="noreferrer" target="_blank">{href === booking.url ? (booking.appRequired ? "App" : "Choose date") : "Check times"} ↗</a>
    </div>;
  }
  return <dialog ref={dialog} onClose={close} aria-label="Find a time" className="m-auto max-h-[92dvh] w-[min(96vw,540px)] overflow-y-auto rounded-3xl bg-white text-teal-950 shadow-xl backdrop:bg-black/40">
    <header className="sticky top-0 z-10 flex items-center justify-between bg-teal-950 px-5 py-3 text-white">
      <div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-lime-200">{SPORTS[sport].label} · Berlin time</p><h2 className="text-xl font-bold">{ping ? "Indoor tables" : "Find a time"}</h2></div>
      <button aria-label="Close time finder" onClick={close} className="rounded-full bg-white/10 p-3"><VenueIcon name="close" /></button>
    </header>
    {ping ? <IndoorTables /> : <div className="space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
        <label>Day<select className={control} value={day} onChange={e => setDay(e.target.value)}>{Array.from({ length: 7 }, (_, i) => {
          const date = dayAfter(today, i);
          return <option value={date} key={date}>{i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Date(date + "T12:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Berlin" })}</option>;
        })}</select></label>
        <label>Start from<select className={control} value={hour} onChange={e => setHour(Number(e.target.value))}>{Array.from({ length: 17 }, (_, i) => <option value={i + 7} key={i}>{clockLabel(i + 7)}</option>)}</select></label>
        <label>Players<select className={control} value={players} onChange={e => setPlayers(Number(e.target.value))}><option value={2}>2 players</option><option value={4}>4 players</option></select></label>
          <label>Per player · 1 hour<select className={control} value={under ?? ""} onChange={e => setUnder(Number(e.target.value) || null)}><option value="">Any price</option>{[10, 12, 15, 20, 25].map(n => <option key={n} value={n}>Under €{n}</option>)}</select></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={indoor} onChange={e => onIndoor(e.target.checked)} className="size-4 accent-teal-900" />Indoor only</label>
          <label className="flex items-center gap-2 text-blue-800"><input type="checkbox" checked={classic} onChange={e => onClassic(e.target.checked)} className="size-4 accent-blue-800" />USC Classic</label>
      </div>
      {start > 23 ? <p>No later starts today. Try tomorrow.</p> : <>
        {padel && <div className="rounded-2xl bg-teal-50 p-4 text-[13px]"><a target="_blank" rel="noreferrer" className="font-bold underline" href={padelSearch}>Search live padel across Berlin at {clockLabel(start)} ↗</a><p className="mt-1">Padelmia opens within 30 minutes of this start. Only the day and time carry over. Check duration, indoor courts and price there.</p></div>}
        <section><h3 className="font-bold">Guest prices · not confirmed slots</h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">Lowest listed indoor rate from {clockLabel(start)}, split {players} ways. Before refunds, credits or fees. Check the calendar for openings and holiday hours.</p>
          {priced.length ? priced.map(result) : <p className="mt-3 text-sm">No matching published price. Try another time or budget.</p>}
        </section>
        {!!unknown.length && <details open={under === null}><summary className="cursor-pointer text-sm font-bold">Check price and hours at the venue ({unknown.length})</summary>{unknown.map(result)}</details>}
      </>}
    </div>}
  </dialog>;
}
