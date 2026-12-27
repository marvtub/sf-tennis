"use client";

import { useState, useCallback, memo } from "react";
import Map, { Marker, NavigationControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import type { CourtLocation, TravelTime } from "@/types";
import type { UserLocation } from "@/hooks/useUserLocation";
import type { CityId } from "@/lib/constants";
import { CITIES, DEFAULT_CITY } from "@/lib/constants";
import { CourtPin, HomePin } from "./CourtPin";
import { TravelBadgeMini } from "./TravelBadge";

interface MapViewProps {
  courts: CourtLocation[];
  selectedId: string | null;
  onSelectCourt: (id: string | null) => void;
  travelTimes: Map<string, TravelTime>;
  mapboxToken: string;
  userLocation: UserLocation;
  focusUser?: boolean;
  locateId?: number;
  indoorOnly?: boolean;
  city: CityId;
}

export function MapView({
  courts,
  selectedId,
  onSelectCourt,
  travelTimes,
  mapboxToken,
  userLocation,
  focusUser = true,
  locateId = 0,
  indoorOnly = false,
  city,
}: MapViewProps) {
  const cityConfig = CITIES[city] ?? CITIES[DEFAULT_CITY];
  const showUser = focusUser && !userLocation.isDefault;
  const center = showUser ? userLocation : cityConfig;
  // Panning is local to this target. Each Locate tap resets it, even if the
  // browser supplies exactly the same coordinates as the previous fix.
  const target = `${city}:${center.lat}:${center.lng}:${locateId}`;
  const [pan, setPan] = useState<{ target: string; view: { latitude: number; longitude: number; zoom: number } }>();
  if (pan && pan.target !== target) setPan(undefined);
  const viewState = pan?.target === target ? pan.view : {
    latitude: center.lat,
    longitude: center.lng,
    zoom: showUser && locateId ? Math.max(cityConfig.zoom, 12) : cityConfig.zoom,
  };

  const handleMapClick = useCallback(() => {
    onSelectCourt(null);
  }, [onSelectCourt]);

  // Single stable selection handler — memoized by id
  const handleCourtSelect = useCallback(
    (id: string) => {
      onSelectCourt(id);
    },
    [onSelectCourt]
  );

  return (
    <Map
      {...viewState}
      onMove={({ viewState }) => setPan({ view: viewState, target })}
      onClick={handleMapClick}
      mapboxAccessToken={mapboxToken}
      mapStyle="mapbox://styles/mapbox/light-v11"
      style={{ width: "100%", height: "100%" }}
      reuseMaps
    >
      <NavigationControl position="top-right" />

      {/* User location marker */}
      {!userLocation.isDefault && (
        <Marker latitude={userLocation.lat} longitude={userLocation.lng} anchor="center" style={{ zIndex: 2, pointerEvents: "none" }}>
          <HomePin />
        </Marker>
      )}

      {/* Court markers — each memoized, only re-render on its own prop changes */}
      {courts.map((loc) => (
        <CourtMarker
          key={loc.id}
          location={loc}
          count={(indoorOnly ? loc.booking?.indoorCount : undefined) ?? loc.booking?.courtCount}
          isSelected={selectedId === loc.id}
          travelTime={travelTimes.get(loc.id)}
          onSelect={handleCourtSelect}
        />
      ))}
    </Map>
  );
}

// Memoized court marker — stable props mean React skips re-render work
interface CourtMarkerProps {
  location: CourtLocation;
  count?: number;
  isSelected: boolean;
  travelTime: TravelTime | undefined;
  onSelect: (id: string) => void;
}

const CourtMarker = memo(
    function CourtMarker({
      location,
      count,
      isSelected,
      travelTime,
      onSelect,
  }: CourtMarkerProps) {
    const handleClick = useCallback(() => {
      onSelect(location.id);
    }, [onSelect, location.id]);

    const handleMarkerClick = useCallback(
      (e: { originalEvent: MouseEvent }) => {
        e.originalEvent.stopPropagation();
        onSelect(location.id);
      },
      [onSelect, location.id]
    );

    return (
      <Marker
        latitude={location.lat}
        longitude={location.lng}
        anchor="center"
        onClick={handleMarkerClick}
      >
        <div className="relative">
          <CourtPin
            location={location}
            count={count}
            isSelected={isSelected}
            onClick={handleClick}
          />
          {!location.booking && <TravelBadgeMini travelTime={travelTime} />}
        </div>
      </Marker>
    );
  },
  (prev, next) => {
    return (
      prev.location.id === next.location.id &&
      prev.location.name === next.location.name &&
      prev.location.availabilityStatus === next.location.availabilityStatus &&
      prev.count === next.count &&
      prev.location.lat === next.location.lat &&
      prev.location.lng === next.location.lng &&
      prev.isSelected === next.isSelected &&
      prev.travelTime?.walking?.durationMinutes ===
        next.travelTime?.walking?.durationMinutes &&
      prev.onSelect === next.onSelect
    );
  }
);
