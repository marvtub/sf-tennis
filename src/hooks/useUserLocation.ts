"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { CITIES, DEFAULT_CITY, type CityId } from "@/lib/constants";

export interface UserLocation {
  lat: number;
  lng: number;
  isDefault: boolean;
}

export type UserLocationStatus =
  | "idle"
  | "requesting"
  | "resolved"
  | "fallback"
  | "denied"
  | "unsupported";

// A device fix belongs to the user, not the selected city. Only the fallback
// changes when browsing other cities. Never prompt except on a user gesture.
export function useUserLocation(cityId: CityId = DEFAULT_CITY) {
  const city = CITIES[cityId] ?? CITIES[DEFAULT_CITY];
  const [fix, setFix] = useState<UserLocation | null>(null);
  const [status, setStatus] = useState<UserLocationStatus>("idle");
  const generation = useRef(0);

  const requestLocation = useCallback((fresh = true) => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    const request = ++generation.current;
    setStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== generation.current) return;
        setFix({ lat: coords.latitude, lng: coords.longitude, isDefault: false });
        setStatus("resolved");
      },
      (error) => {
        if (request !== generation.current) return;
        if (error.code === 1) setFix(null);
        setStatus(error.code === 1 ? "denied" : "fallback");
      },
      { enableHighAccuracy: fresh, timeout: fresh ? 15000 : 10000, maximumAge: fresh ? 0 : 300000 }
    );
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    const initial = generation.current;
    let cancelled = false;
    let permission: PermissionStatus | undefined;
    function onChange() {
      if (permission?.state === "granted") {
        // A prompt granted during an explicit request already has a fix in flight.
        setStatus((current) => current === "denied" ? "idle" : current);
      } else {
        ++generation.current;
        setFix(null);
        setStatus(permission?.state === "denied" ? "denied" : "idle");
      }
    }
    navigator.permissions?.query?.({ name: "geolocation" }).then((result) => {
      if (cancelled) return;
      permission = result;
      permission.addEventListener?.("change", onChange);
      if (initial !== generation.current) return;
      if (result.state === "granted") requestLocation(false);
      if (result.state === "denied") setStatus("denied");
    }).catch(() => { /* Locate still works without the Permissions API. */ });
    return () => {
      cancelled = true;
      ++generation.current;
      permission?.removeEventListener?.("change", onChange);
    };
  }, [requestLocation]);

  return {
    ...(fix ?? { lat: city.lat, lng: city.lng, isDefault: true }),
    status,
    requestLocation,
  };
}
