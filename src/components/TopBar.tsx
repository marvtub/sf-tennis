"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { TimeSince } from "./TimeSince";
import type { Sport, CityId } from "@/lib/constants";
import { CITIES, SPORTS } from "@/lib/constants";
import type { UserLocationStatus } from "@/hooks/useUserLocation";

interface TopBarProps {
  loading: boolean;
  hasData: boolean;
  fetchedAt: string | null;
  viewMode: "map" | "list";
  sport: Sport;
  city: CityId;
  onCityChange: (city: CityId) => void;
  onSportChange: (sport: Sport) => void;
  userLocationStatus: UserLocationStatus;
  onRefresh: () => void;
  onRequestLocation: () => void;
  onToggleView: () => void;
  onShowSearch: () => void;
  onFindTime?: () => void;
}

export function TopBar({
  loading,
  hasData,
  fetchedAt,
  viewMode,
  sport,
  city,
  onCityChange,
  onSportChange,
  userLocationStatus,
  onRefresh,
  onRequestLocation,
  onToggleView,
  onShowSearch,
  onFindTime,
}: TopBarProps) {
  const [showMenu, setShowMenu] = useState(false);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const cityConfig = CITIES[city];
  const selectorClass =
    "h-10 min-w-0 flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-800 hover:border-teal-600 md:flex-none";
  const locationLabel =
    userLocationStatus === "requesting"
      ? "Locating…"
      : userLocationStatus === "resolved"
        ? "My location"
        : userLocationStatus === "denied"
          ? "Location blocked"
          : userLocationStatus === "unsupported"
            ? "Location unavailable"
            : "Use my location";

  useEffect(() => {
    if (!showMenu) return;

    function handleOutsidePointer(event: PointerEvent) {
      if (menuRef.current?.contains(event.target as Node)) return;
      setShowMenu(false);
    }

    document.addEventListener("pointerdown", handleOutsidePointer, true);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer, true);
  }, [showMenu]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !showMenu) return;

    event.preventDefault();
    event.stopPropagation();
    setShowMenu(false);
    menuButtonRef.current?.focus();
  };

  return (
    <header className="relative z-10 shrink-0 border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 px-3 py-2 sm:gap-x-2 lg:px-6 lg:py-3">
        <h1 className="mr-auto flex items-center gap-2 text-base font-bold tracking-tight text-teal-950 sm:text-lg">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 max-[350px]:hidden">
            <rect width="32" height="32" rx="10" fill="#10433c" />
            <g transform="rotate(32 16 16)"><circle cx="16" cy="16" r="10.8" fill="#d5fa66" />
              <path d="M9 7Q20 16 9 25M23 7Q12 16 23 25" fill="none" stroke="#10433c" strokeWidth="1.7" /></g>
          </svg>
          Court Finder
        </h1>
        {onFindTime && <button onClick={onFindTime} aria-label="Find a time" className="flex h-10 items-center gap-1.5 rounded-xl bg-[#d6fc6c] px-2 text-xs font-bold text-teal-950 hover:bg-lime-200 sm:px-3">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>
          <span className="hidden lg:inline">Find a time</span><span className="max-[354px]:hidden lg:hidden">Times</span>
        </button>}
        <button onClick={onShowSearch} aria-label={sport === "ping-pong" ? "Search tables" : "Search courts"} className="inline-flex h-10 items-center justify-center gap-3 rounded-xl px-2.5 text-sm text-slate-600 hover:bg-slate-100 lg:mr-3 lg:border lg:border-slate-200">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <span className="hidden lg:inline">Search</span><kbd className="hidden text-xs lg:inline">⌘K</kbd>
        </button>
        <div className="order-last flex w-full gap-2 md:order-none md:w-auto">
          <select
            aria-label="City"
            value={city}
            className={`${selectorClass} flex-[1.35]`}
            onChange={(e) => onCityChange(e.target.value)}
          >
            {Object.entries(CITIES).map(([id, c]) => (
              <option key={id} value={id}>
                {id === "berlin" ? c.shortLabel : c.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Sport"
            value={sport}
            className={`${selectorClass} ${sport === "ping-pong" ? "min-w-[108px]" : ""}`}
            onChange={(e) => onSportChange(e.target.value as Sport)}
          >
            {cityConfig.sports.map((s) => (
              <option key={s} value={s}>
                {SPORTS[s].label}
              </option>
            ))}
          </select>
          <button onClick={onToggleView} className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-950 px-3 text-sm font-semibold text-white hover:bg-teal-800" aria-label={viewMode === "map" ? "Switch to list view" : "Switch to map view"}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none">
              <path d={viewMode === "map" ? "M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13" : "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"}/>
            </svg>
            {viewMode === "map" ? "List" : "Map"}
          </button>
        </div>

        {/* Right: controls */}
        <div className="flex shrink-0 items-center gap-0.5 text-sm text-slate-600 sm:gap-1">
          {loading && hasData && !cityConfig.externalBooking && (
            <span className="hidden xl:inline animate-pulse text-xs">Refreshing...</span>
          )}
          {fetchedAt && !loading && (
            <span className="hidden xl:inline">
              <TimeSince isoString={fetchedAt} />
            </span>
          )}

          {!cityConfig.externalBooking && (
            <button
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh courts"
              className="size-9 rounded-xl text-xl hover:bg-slate-100 disabled:opacity-50"
            >
              ↻
            </button>
          )}

          <button
            onClick={onRequestLocation}
            disabled={userLocationStatus === "requesting" || userLocationStatus === "unsupported"}
            aria-label={locationLabel}
            title={locationLabel}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors disabled:opacity-60 sm:px-3 ${
              userLocationStatus === "resolved"
                ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                : userLocationStatus === "denied"
                  ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                  : userLocationStatus === "unsupported"
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-blue-50 text-blue-800 hover:bg-blue-100"
            }`}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
            <span className={onFindTime ? "max-[445px]:hidden md:max-lg:hidden" : "max-[350px]:hidden"}>{userLocationStatus === "requesting" ? "Locating…" : "Locate"}</span>
          </button>

          {/* Menu button */}
          <div ref={menuRef} onKeyDown={handleMenuKeyDown}>
            <button
              ref={menuButtonRef}
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Menu"
              aria-expanded={showMenu}
              aria-controls={menuId}
              className="size-9 rounded-xl text-lg tracking-wider hover:bg-slate-100"
            >
              ⋯
            </button>

            {showMenu && (
              <div
                id={menuId}
                className="absolute right-3 top-full z-[60] w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
              >
                <MenuLink href="/docs">Docs</MenuLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuLink({ children, href }: { children: React.ReactNode; href: string }) {
  return (
    <a
      href={href}
      className="block w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-gray-50"
    >
      {children}
    </a>
  );
}
