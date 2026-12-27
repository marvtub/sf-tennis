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
  courtCount: number;
  onCityChange: (city: CityId) => void;
  onSportChange: (sport: Sport) => void;
  userLocationStatus: UserLocationStatus;
  onRefresh: () => void;
  onRequestLocation: () => void;
  onToggleView: () => void;
  onShowSearch: () => void;
}

export function TopBar({
  loading,
  hasData,
  fetchedAt,
  viewMode,
  sport,
  city,
  courtCount,
  onCityChange,
  onSportChange,
  userLocationStatus,
  onRefresh,
  onRequestLocation,
  onToggleView,
  onShowSearch,
}: TopBarProps) {
  const [showMenu, setShowMenu] = useState(false);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const cityConfig = CITIES[city];
  const selectorClass =
    "min-w-0 flex-1 rounded-lg bg-gray-100 px-2 py-2 text-sm font-medium text-gray-800 hover:bg-gray-200 sm:flex-none";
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
    <div className="relative z-10 shrink-0 border-b border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        {/* Left: title + search trigger */}
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-base font-bold truncate">🎾 Court Finder</h1>
          <span className="text-xs text-gray-500 hidden lg:inline">
            · {courtCount} venue{courtCount !== 1 ? "s" : ""}
          </span>

          {/* Search trigger */}
          <button
            onClick={onShowSearch}
            aria-label="Search courts"
            className="hidden lg:flex items-center gap-2 px-3 py-1 text-xs text-gray-400 bg-gray-100 hover:bg-gray-200 border rounded-lg transition-colors ml-1"
          >
            🔍 Search
            <kbd className="px-1 py-0.5 text-[10px] font-medium bg-white border rounded">⌘K</kbd>
          </button>
          <button
            onClick={onShowSearch}
            aria-label="Search courts"
            className="lg:hidden px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
          >
            🔍
          </button>
        </div>

        <div className="order-last flex w-full gap-2 md:order-none md:w-auto">
          <select
            aria-label="City"
            value={city}
            className={selectorClass}
            onChange={(e) => onCityChange(e.target.value)}
          >
            {Object.entries(CITIES).map(([id, c]) => (
              <option key={id} value={id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Sport"
            value={sport}
            className={selectorClass}
            onChange={(e) => onSportChange(e.target.value as Sport)}
          >
            {cityConfig.sports.map((s) => (
              <option key={s} value={s}>
                {SPORTS[s].label}
              </option>
            ))}
          </select>
        </div>

        {/* Right: controls */}
        <div className="flex items-center gap-1.5 text-sm text-gray-600 flex-shrink-0">
          {loading && hasData && !cityConfig.externalBooking && (
            <span className="hidden xl:inline animate-pulse text-xs">Refreshing...</span>
          )}
          {fetchedAt && !loading && (
            <span className="hidden sm:inline">
              <TimeSince isoString={fetchedAt} />
            </span>
          )}

          {!cityConfig.externalBooking && (
            <button
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh courts"
              className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-50 transition-colors"
            >
              ↻
            </button>
          )}

          <button
            onClick={onRequestLocation}
            disabled={userLocationStatus === "requesting" || userLocationStatus === "unsupported"}
            aria-label={locationLabel}
            title={locationLabel}
            className={`px-2 py-1 text-xs rounded transition-colors disabled:opacity-50 ${
              userLocationStatus === "resolved"
                ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                : userLocationStatus === "denied"
                  ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                  : userLocationStatus === "unsupported"
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            {userLocationStatus === "requesting" ? "📡" : "📍"}
          </button>

          {/* Map/List toggle */}
          <button
            onClick={onToggleView}
            className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
            aria-label={viewMode === "map" ? "Switch to list view" : "Switch to map view"}
          >
            {viewMode === "map" ? "List" : "Map"}
          </button>

          {/* Menu button */}
          <div ref={menuRef} className="relative" onKeyDown={handleMenuKeyDown}>
            <button
              ref={menuButtonRef}
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Menu"
              aria-expanded={showMenu}
              aria-controls={menuId}
              className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
            >
              ☰
            </button>

            {showMenu && (
              <div
                id={menuId}
                className="absolute right-0 top-8 z-[60] bg-white rounded-lg shadow-xl border py-1 w-48"
              >
                <MenuLink href="/docs">Docs</MenuLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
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
