"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTravelTimes } from "@/hooks/useTravelTimes";
import type { UserLocation } from "@/hooks/useUserLocation";
import { distanceLabel, metres } from "@/lib/nearby";
import { accessLabel, filterTables, groundsSource, guide, photoNote, siteNote, tableColors, tableFacts, tableFilters, tableLegend, tableName, tablePhoto, tableStatus, type TableAccess, type Table, type TableFilter } from "@/lib/tables";
import { MapView } from "./MapView";
import { TravelBadge } from "./TravelBadge";
import { VenueIcon } from "./VenueIcon";

interface Props {
  mapboxToken: string;
  userLocation: UserLocation;
  origin: UserLocation;
  focusUser: boolean;
  locateId: number;
  list: boolean;
  selectedId: string | null;
  select: (id: string | null) => void;
  searchRequested: boolean;
  onSearchHandled: () => void;
}

type Snapshot = { asOf: string; tables: Table[] };
const empty: Table[] = [];
// One snapshot per page, including rapid sport switches and Strict Mode remounts.
let snapshotRequest: Promise<Snapshot> | undefined;
function loadSnapshot() {
  return snapshotRequest ??= fetch("/berlin-tables.json").then(async res => {
    if (!res.ok) throw Error();
    const data: Snapshot = await res.json();
    if (!data.tables?.length) throw Error();
    return data;
  }).catch(error => { snapshotRequest = undefined; throw error; });
}

export function TableExplorer({ mapboxToken, userLocation, origin, focusUser, locateId, list, selectedId, select, searchRequested, onSearchHandled }: Props) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const params = useSearchParams();
  const requested = params.get("feature") ?? "";
  const [feature, setFeature] = useState<TableFilter>(Object.hasOwn(tableFilters, requested) ? requested as TableFilter : "all");
  const [access, setAccess] = useState<TableAccess>(params.get("public") === "1" ? "public" : params.get("restricted") === "1" ? "all" : "hide-restricted");
  const [aerial, setAerial] = useState(false);
  const [limit, setLimit] = useState(40);
  const input = useRef<HTMLInputElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (failed) return;
    let current = true;
    loadSnapshot().then(data => { if (current) setSnapshot(data); }, () => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [failed]);
  useEffect(() => {
    if (searchRequested) {
      if (selectedId) { select(null); return; }
      input.current?.focus();
      onSearchHandled();
    }
  }, [searchRequested, onSearchHandled, select, selectedId]);
  const tables = snapshot?.tables ?? empty;
  const matches = useMemo(() => filterTables(tables, query, feature, access), [tables, query, feature, access]);
  const ranked = useMemo(() => list ? matches.map(t => ({ t, m: metres(origin, t) })).sort((a, b) => a.m - b.m) : [], [list, matches, origin.lat, origin.lng]);
  // Old shared links can now point at a hidden school. Explain why, without routing there.
  const selected = tables.find(t => t.id === selectedId);
  const restricted = selected?.school || selected?.access === "restricted";
  const times = useTravelTimes(selected && !restricted ? [selected] : [], origin);
  const publicCount = matches.filter(t => t.access === "public").length;
  const statuses = useMemo(() => new Set(matches.map(tableStatus)), [matches]);
  const backup = selected && (restricted ? tables : matches).filter(t => t.id !== selected.id && t.access === "public" && !t.school && t.net !== "no")
    .map(t => ({ t, m: metres(selected, t) })).filter(({ m }) => m <= 500).sort((a, b) => a.m - b.m)[0];
  const search = query.trim() || (feature !== "all" && origin.isDefault ? feature : "");
  function resetResults() {
    select(null);
    setLimit(40);
    if (rows.current) rows.current.scrollTop = 0;
  }
  function changeFilters(next: TableFilter, mode: TableAccess) {
    resetResults();
    setFeature(next);
    setAccess(mode);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("feature");
    else url.searchParams.set("feature", next);
    if (mode === "all") url.searchParams.set("restricted", "1");
    else url.searchParams.delete("restricted");
    if (mode === "public") url.searchParams.set("public", "1");
    else url.searchParams.delete("public");
    window.history.replaceState(null, "", url);
  }
  if (failed) return <div role="alert" className="p-8 text-center">Couldn’t load the Berlin table map. <button className="underline" onClick={() => setFailed(false)}>Retry</button></div>;

  return <div className={list ? "mx-auto flex h-full max-w-3xl flex-col bg-white" : "h-full"}>
    <section aria-label="Berlin ping pong" className={list ? "border-b border-slate-200 p-4" : `absolute left-3 top-3 z-[3] w-[min(340px,calc(100vw-72px))] rounded-2xl bg-white p-3 shadow-lg sm:left-5 sm:top-5 ${selected ? "hidden lg:block" : ""}`}>
      <div className="flex items-center justify-between gap-1 text-[13px] text-teal-950" role="status">
        <strong>{snapshot ? `${matches.length.toLocaleString("en-US")} mapped spot${matches.length === 1 ? "" : "s"}` : "Finding tables…"}</strong>
        <span className="text-xs text-teal-800">{publicCount} marked public</span>
      </div>
      <input ref={input} type="search" value={query} aria-label="Filter tables" placeholder="Park, street or neighborhood" onChange={e => { setQuery(e.target.value); resetResults(); }} className="my-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base focus:outline-teal-700 md:text-sm" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-teal-950 max-[359px]:grid max-[359px]:grid-cols-1">
        <select aria-label="Table access" value={access} onChange={e => changeFilters(feature, e.target.value as TableAccess)} className="h-9 min-w-0 flex-1 rounded-xl bg-teal-50 px-1">
          <option value="hide-restricted">Hide restricted</option><option value="public">Public only</option><option value="all">Include restricted</option>
        </select>
        <select className="h-9 min-w-0 flex-1 rounded-xl bg-teal-50 px-2 sm:max-w-52" aria-label="Table features" value={feature} onChange={e => changeFilters(e.target.value as TableFilter, access)}>
          {Object.entries(tableFilters).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
        </select>
      </div>
      {list ? <p className="mt-2 text-xs text-slate-600">Straight-line distance from {origin.isDefault ? "Berlin center" : "your location"}. Check signs on site.</p>
        : <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold">
          {(["public", "grounds", "unknown", "restricted"] as const).map(key => statuses.has(key) && (
            <span key={key} style={{ color: tableColors[key] }} className="flex items-center gap-1">
              <span className="size-3 rounded-full border border-white bg-current ring-1 ring-teal-950" />{tableLegend[key]}
            </span>
          ))}
        </div>}
      {snapshot && <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600">
        <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
        <a className="underline" href="/berlin-tables.json" download>ODbL · {snapshot.asOf}</a>
      </div>}
      {!matches.length && snapshot && <button className="mt-2 text-sm font-semibold text-teal-900 underline" onClick={() => { setQuery(""); changeFilters("all", "hide-restricted"); }}>No matches. Clear filters</button>}
    </section>
    {list ? <div ref={rows} className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
      {ranked.slice(0, limit).map(({ t, m }) => <button key={t.id} onClick={() => select(t.id)} aria-pressed={selectedId === t.id} className="block w-full px-5 py-3 text-left hover:bg-teal-50 aria-pressed:bg-teal-50">
        {tablePhoto(t) && <img loading="lazy" src={tablePhoto(t)?.src} alt="" className="float-left mr-3 size-16 rounded-xl object-cover" />}
        <div className="flex items-center justify-between gap-2 text-sm font-semibold text-teal-950"><span>{tableName(t)}</span><span className="shrink-0 text-xs tabular-nums">{distanceLabel(m)}</span></div>
        <div className="mt-1 text-xs text-slate-600">{t.park && `${t.street} · `}{t.area}</div>
        <div className={`mt-1 text-xs font-semibold ${t.access === "restricted" || t.net === "no" ? "text-orange-800" : t.access ? "text-teal-800" : "text-slate-600"}`}>{tableFacts(t)}</div>
      </button>)}
      {ranked.length > limit && <button className="w-full p-5 text-sm font-semibold text-teal-800" onClick={() => setLimit(n => n + 40)}>Show more spots</button>}
    </div> : <>
      <MapView city="berlin" courts={[]} tables={matches} selectedId={selectedId} onSelectCourt={select} tableSearch={search} aerial={aerial}
        travelTimes={times} mapboxToken={mapboxToken} userLocation={userLocation} focusUser={focusUser} locateId={locateId} />
      <button aria-pressed={aerial} aria-label="Aerial view" onClick={() => setAerial(!aerial)} className={`absolute z-[4] rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-teal-950 shadow-md ${selected ? "top-3 left-3 lg:top-60 lg:left-5" : "bottom-10 left-3 sm:left-5"}`}>{aerial ? "Street map" : "Aerial view"}</button>
    </>}
    {selected && <TablePanel key={selected.id} t={selected} origin={origin} close={() => select(null)}
      backup={backup && <button className="mt-3 block w-full rounded-xl bg-teal-50 p-3 text-left text-xs font-semibold text-teal-900 hover:bg-teal-100" onClick={() => select(backup.t.id)}>
        Try another public spot · {distanceLabel(backup.m)} away ›
      </button>}>
      {!restricted && <TravelBadge travelTime={times.get(selected.id) ?? null} destLat={selected.lat} destLng={selected.lng} originLat={origin.lat} originLng={origin.lng} />}
    </TablePanel>}
  </div>;
}

function TablePanel({ t, origin, close, backup, children }: { t: Table; origin: UserLocation; close: () => void; backup: React.ReactNode; children: React.ReactNode }) {
  const note = siteNote(t);
  const observation = photoNote(t);
  const photo = tablePhoto(t);
  const facts = [
    ["Net", t.net === "no" ? "Missing" : t.net === "yes" ? t.netMaterial ?? "Listed" : undefined],
    ["Lighting", t.lit], ["Cover", t.indoor === "yes" ? "Indoor" : t.covered],
    ["Entry fee", t.fee], ["Material", t.material?.replaceAll(";", " / ")], ["Ground", t.ground?.replaceAll("_", " ")],
    ["Wheelchair", t.wheelchair], ["Shape", t.round && "Round"],
  ].filter(([, value]) => value);
  const missing = [!t.net && !observation?.net && "net", !t.lit && "lighting",
    !t.covered && t.indoor !== "yes" && !observation?.openAir && "cover", !t.fee && "entry fee"].filter(Boolean);
  return <section aria-label="Table details" className="absolute inset-x-0 bottom-0 z-20 flex max-h-[72%] flex-col overflow-hidden rounded-t-[22px] bg-white text-sm text-teal-950 shadow-xl md:inset-auto md:top-5 md:right-5 md:max-h-[calc(100%-40px)] md:w-[386px] md:rounded-[22px] motion-safe:animate-[arrive_230ms_ease-out]">
    <div className="relative shrink-0 bg-teal-950 py-4 pl-5 pr-14 text-white">
      <button onClick={close} aria-label="Close" className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-white/10"><VenueIcon name="close" /></button>
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-lime-200">Ping pong · {t.area}</p>
      <h2 className="mt-1 text-xl font-bold tracking-tight">{tableName(t)}</h2>
      {t.park && <p className="text-xs text-teal-100">Near {t.street}</p>}
    </div>
    <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
      <p style={{ color: tableColors[tableStatus(t)] }}><strong>{accessLabel(t)}.</strong> {t.school ? "This may be for pupils only. Use it only during posted public hours or with permission." : t.access === "restricted" ? "Don’t enter without permission." : t.grounds && !t.access ? "Table access isn’t confirmed. Check signs for rules and hours." : "Check signs before playing."}</p>
      {t.grounds && <a className="text-xs text-slate-600 underline" href={groundsSource} target="_blank" rel="noreferrer">Berlin public grounds register ↗</a>}
      {photo && <figure className="mt-3">
        <a href={photo.source} target="_blank" rel="noreferrer" aria-label="Site photo">
          <img alt={`Ping pong at ${t.park || t.street}`} src={photo.src} className="max-h-52 w-full rounded-xl bg-slate-100 object-contain" />
        </a>
        <figcaption className="mt-1 text-[11px] text-slate-600">
          <a className="underline" href={photo.source} target="_blank" rel="noreferrer">{photo.author} ↗</a> · resized · {photo.cc0 ? "CC0" : <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>}
        </figcaption>
      </figure>}
      <div className="mt-3 rounded-xl bg-slate-50 p-3">
        {observation && <section aria-label="Photo observations" className="mb-3">
          <h3 className="text-xs font-semibold text-teal-800">In the photo · {observation.date}</h3>
          <p className="mt-1 font-semibold">{[observation.visible === 1 ? "1 table" : `${observation.visible} tables`, observation.net, observation.footing, observation.openAir && "Open air"].filter(Boolean).join(" · ")}</p>
          <p className="mt-1 text-[13px]">{observation.note}</p>
        </section>}
        <p className="text-xs font-medium text-slate-600">Condition not verified{missing.length ? `. Also unconfirmed: ${missing.join(", ")}.` : "."}</p>
        {note && <p className="mt-1 text-[13px]">{note} <a className="underline" href={guide} target="_blank" rel="noreferrer">The Berliner, 2023 ↗</a></p>}
        {facts.length > 0 && <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">{facts.map(([label, value]) => <div key={String(label)} className="flex flex-wrap justify-between gap-1"><dt className="text-slate-600">{label}</dt><dd className="font-semibold capitalize">{value}</dd></div>)}</dl>}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-semibold text-teal-800 underline">
        <a href={`https://plattentreff.app/karte/?lat=${t.lat}&lng=${t.lng}&zoom=17`} target="_blank" rel="noreferrer">Look for nearby photos & reviews ↗</a>
      </div>
      {backup}
      <p className="mt-3 text-xs text-slate-600"><a href={`https://www.openstreetmap.org/${t.id.startsWith("n") ? "node" : "way"}/${t.id.slice(1)}`} target="_blank" rel="noreferrer" className="underline">OpenStreetMap · {t.id}</a>{t.checked && ` · Map check ${t.checked}`}</p>
    </div>
    {children && <div className="shrink-0 border-t border-slate-200 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
      <p className="mb-2 text-xs text-slate-600">{distanceLabel(metres(t, origin))} straight line from {origin.isDefault ? "Berlin center" : "your location"}</p>
      {children}
    </div>}
  </section>;
}
