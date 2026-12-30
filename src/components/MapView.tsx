"use client";

import { useState, useCallback, memo } from "react";
import Map, { Marker, NavigationControl, type MapRef } from "react-map-gl/mapbox";
import { LoadingSkeleton } from "./LoadingSkeleton";
import "mapbox-gl/dist/mapbox-gl.css";
import type { CourtLocation, TravelTime } from "@/types";
import type { UserLocation } from "@/hooks/useUserLocation";
import type { CityId } from "@/lib/constants";
import { CITIES, DEFAULT_CITY } from "@/lib/constants";
import { CourtPin, HomePin } from "./CourtPin";
import { TravelBadgeMini } from "./TravelBadge";
import { TableLayer, pickTable, tableLayers } from "./TableLayer";
import type { Table } from "@/lib/tables";

interface MapViewProps {
  courts: CourtLocation[];
  selectedId: string | null;
  onSelectCourt: (id: string | null) => void;
  travelTimes: Map<string, TravelTime>;
  mapboxToken: string;
  onDetailZoom?: (nearby: boolean) => void;
  userLocation: UserLocation;
  focusUser?: boolean;
  locateId?: number;
  indoorOnly?: boolean;
  city: CityId;
  tables?: Table[];
  tableSearch?: string;
  aerial?: boolean;
}

export function MapView({
  courts,
  selectedId,
  onSelectCourt,
  travelTimes,
  mapboxToken,
  onDetailZoom,
  userLocation,
  focusUser = true,
  locateId = 0,
  indoorOnly = false,
  city,
  tables,
  tableSearch = "",
  aerial = false,
}: MapViewProps) {
  const cityConfig = CITIES[city] ?? CITIES[DEFAULT_CITY];
  const showUser = focusUser && !userLocation.isDefault;
  const center = showUser ? userLocation : cityConfig;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const ping = Boolean(tables);
  const zoom = ping && showUser ? 14 : showUser && locateId ? Math.max(cityConfig.zoom, 12) : cityConfig.zoom;
  const { lat, lng } = center;
  // Mapbox owns the camera during gestures. Only an explicit change of target
  // reattaches this ref, including a Locate tap at unchanged coordinates.
  const focusMap = useCallback((map: MapRef | null) => {
    if (!map) return;
    if (!showUser) {
      // Keep venues clear of the city card and map controls, even in landscape.
      const height = map.getContainer().clientHeight;
      map.fitBounds(ping ? [13.10, 52.38, 13.75, 52.66] : cityConfig.bounds, {
        padding: { left: 32, right: 32, top: Math.min(164, height * 0.3), bottom: Math.min(48, height * 0.1) },
        maxZoom: cityConfig.zoom + 1, duration: 0, retainPadding: false,
      });
    } else {
      map.jumpTo({ center: [lng, lat], zoom, bearing: 0, pitch: 0 });
    }
    onDetailZoom?.(!cityConfig.externalBooking && map.getZoom() >= cityConfig.zoom);
    setReady(true);
  }, [cityConfig, lat, lng, zoom, showUser, locateId, onDetailZoom, ping]);

  if (failed) return <p role="alert" className="grid h-full place-items-center px-6 text-center text-sm text-teal-950">Map unavailable. Switch to List to browse venues.</p>;

  return (
    <div className="relative h-full overflow-hidden">
      {!ready && <LoadingSkeleton />}
      {ready && <span key={city} aria-hidden="true" className="city-pulse" />}
      <Map
        ref={focusMap}
        initialViewState={{ latitude: lat, longitude: lng, zoom }}
        onError={(event) => { if (!event.target) setFailed(true); }}
        interactiveLayerIds={ping ? tableLayers : undefined}
        onClick={event => ping ? pickTable(event, onSelectCourt) : onSelectCourt(null)}
        onZoomEnd={({ viewState }) => onDetailZoom?.(!cityConfig.externalBooking && viewState.zoom >= cityConfig.zoom)}
        mapboxAccessToken={mapboxToken}
        mapStyle={aerial ? "mapbox://styles/mapbox/satellite-streets-v12" : "mapbox://styles/mapbox/streets-v12"}
        fadeDuration={100}
        dragRotate={false}
        pitchWithRotate={false}
        reuseMaps
      >
        <NavigationControl position="top-right" showCompass={false} />
        {!userLocation.isDefault && (
          <Marker latitude={userLocation.lat} longitude={userLocation.lng} anchor="center" style={{ zIndex: 2, pointerEvents: "none" }}>
            <HomePin />
          </Marker>
        )}
        {tables && <TableLayer tables={tables} selectedId={selectedId} search={tableSearch} />}
        {courts.map((loc, index) => (
          <CourtMarker
            key={loc.id}
            location={loc}
            count={(indoorOnly ? loc.booking?.indoorCount : undefined) ?? loc.booking?.courtCount}
            isSelected={selectedId === loc.id}
            travelTime={travelTimes.get(loc.id)}
            order={index}
            onSelect={onSelectCourt}
          />
        ))}
      </Map>
    </div>
  );
}

// Memoized court marker — stable props mean React skips re-render work
interface CourtMarkerProps {
  location: CourtLocation;
  count?: number;
  order: number;
  isSelected: boolean;
  travelTime: TravelTime | undefined;
  onSelect: (id: string) => void;
}

const CourtMarker = memo(
  function CourtMarker({
    location,
    count,
    order,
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
        <div className="court-arrival relative" style={{ animationDelay: `${(order % 9) * 14}ms` }}>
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
      prev.order === next.order &&
      prev.location.lat === next.location.lat &&
      prev.location.lng === next.location.lng &&
      prev.isSelected === next.isSelected &&
      prev.travelTime?.walking?.durationMinutes ===
        next.travelTime?.walking?.durationMinutes &&
      prev.onSelect === next.onSelect
    );
  }
);
