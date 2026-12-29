// @vitest-environment jsdom

import { act, useCallback, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { UserLocation } from "@/hooks/useUserLocation";
import { CITIES } from "@/lib/constants";
import type { CourtLocation } from "@/types";
import { MapView } from "./MapView";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean })
  .IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("react-map-gl/mapbox", () => ({
  default: ({ children, ref, onMove }: {
    children: ReactNode;
    ref: (value: MockCamera | null) => void;
    onMove?: unknown;
  }) => {
    expect(onMove).toBeUndefined(); // No React state update per pan frame.
    return <div data-testid="map" ref={useMockCamera(ref)}>
      <button data-testid="pan" onClick={(event) => {
        const map = event.currentTarget.parentElement!;
        map.dataset.latitude = "38";
        map.dataset.longitude = "-122";
      }} />
      {children}
    </div>;
  },
  Marker: ({ children }: { children: ReactNode }) => children,
  NavigationControl: () => null,
}));

interface MockCamera {
  jumpTo: (args: { center: number[] }) => void;
  fitBounds: (bounds: number[]) => void;
  getContainer: () => HTMLDivElement;
}

function useMockCamera(ref: (value: MockCamera | null) => void) {
  return useCallback((map: HTMLDivElement | null) => {
    ref(map && {
      getContainer: () => map,
      fitBounds(bounds) {
        map.dataset.bounds = bounds.join(",");
        delete map.dataset.latitude;
      },
      jumpTo({ center }) {
        delete map.dataset.bounds;
        map.dataset.longitude = String(center[0]);
        map.dataset.latitude = String(center[1]);
      },
    });
  }, [ref]);
}

describe("MapView location behavior", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  async function renderWithLocation(userLocation: UserLocation, locateId = 0, focusUser = true) {
    await act(async () => {
      root.render(
        <MapView
          courts={[]}
          selectedId={null}
          onSelectCourt={() => {}}
          travelTimes={new Map()}
          mapboxToken="test-token"
          userLocation={userLocation}
          locateId={locateId}
          focusUser={focusUser}
          city="sf"
        />,
      );
    });
  }

  function expectMapCenteredAt(latitude: number, longitude: number) {
    const map = container.querySelector('[data-testid="map"]');
    expect(map?.getAttribute("data-latitude")).toBe(String(latitude));
    expect(map?.getAttribute("data-longitude")).toBe(String(longitude));
  }

  it("keeps a pan across rerenders until Locate is pressed again at the same coordinates", async () => {
    const fix = { lat: 37.78, lng: -122.42, isDefault: false };
    await renderWithLocation(fix, 1);
    await act(async () => container.querySelector<HTMLButtonElement>('[data-testid="pan"]')!.click());
    await renderWithLocation({ ...fix }, 1);
    expectMapCenteredAt(38, -122);
    await renderWithLocation({ ...fix }, 2);
    expectMapCenteredAt(fix.lat, fix.lng);
  });

  it("separates a distant device from the selected city until Locate is pressed", async () => {
    const fix = { lat: 52.52, lng: 13.41, isDefault: false };
    await renderWithLocation(fix, 0, false);
    expect(container.querySelector('[data-testid="map"]')?.getAttribute("data-bounds")).toBe(CITIES.sf.bounds.join(","));
    expect(container.querySelector('[aria-label="Your location"]')).not.toBeNull();
    await renderWithLocation(fix, 1);
    expectMapCenteredAt(fix.lat, fix.lng);
    await renderWithLocation(fix, 0, false);
    expect(container.querySelector('[data-testid="map"]')?.getAttribute("data-bounds")).toBe(CITIES.sf.bounds.join(","));
  });

  it("recenters after each newly resolved location", async () => {
    await renderWithLocation({
      lat: CITIES.sf.lat,
      lng: CITIES.sf.lng,
      isDefault: true,
    });

    await renderWithLocation({ lat: 37.78, lng: -122.42, isDefault: false });
    expectMapCenteredAt(37.78, -122.42);

    await renderWithLocation({ lat: 37.79, lng: -122.41, isDefault: false });
    expectMapCenteredAt(37.79, -122.41);
  });

  it("shows a blue dot only for a resolved user location", async () => {
    await renderWithLocation({
      lat: CITIES.sf.lat,
      lng: CITIES.sf.lng,
      isDefault: true,
    });
    expect(container.querySelector('[aria-label="Your location"]')).toBeNull();

    await renderWithLocation({ lat: 37.78, lng: -122.42, isDefault: false });
    expect(container.querySelector('[aria-label="Your location"]')).not.toBeNull();

    await renderWithLocation({
      lat: CITIES.sf.lat,
      lng: CITIES.sf.lng,
      isDefault: true,
    });
    expect(container.querySelector('[aria-label="Your location"]')).toBeNull();
  });

  it("renames the right keyed marker without leaving a stale accessible name", async () => {
    const onSelectCourt = vi.fn();
    const travelTimes = new Map();
    const court: CourtLocation = {
      id: "court-1",
      name: "Old name",
      lat: 37.77,
      lng: -122.42,
      address: "",
      hoursOfOperation: "",
      accessInfo: "",
      gettingThereInfo: "",
      imageUrl: null,
      courts: [],
      availabilityStatus: "available",
      totalSlotsToday: 1,
      totalSlotsWeek: 1,
    };
    const neighbor: CourtLocation = {
      ...court,
      id: "court-2",
      name: "Neighbor",
      lat: 37.78,
    };
    const userLocation: UserLocation = {
      lat: CITIES.sf.lat,
      lng: CITIES.sf.lng,
      isDefault: true,
    };

    async function renderWithCourts(courts: CourtLocation[]) {
      await act(async () => {
        root.render(
          <MapView
            courts={courts}
            selectedId={null}
            onSelectCourt={onSelectCourt}
            travelTimes={travelTimes}
            mapboxToken="test-token"
            userLocation={userLocation}
            city="sf"
          />,
        );
      });
    }

    function getMarkerButton(accessibleName: string) {
      const button = Array.from(
        container.querySelectorAll<HTMLButtonElement>("button"),
      ).find((candidate) => candidate.getAttribute("aria-label") === accessibleName);
      if (!button) throw new Error(`Missing marker: ${accessibleName}`);
      return button;
    }

    await renderWithCourts([court, neighbor]);
    const originalButton = getMarkerButton("Old name: Available today");
    const neighborButton = getMarkerButton("Neighbor: Available today");

    // Reorder the array while changing only court-1's name. Stable callbacks,
    // status, coordinates, and ids force the CourtMarker and CourtPin name
    // comparator paths; keyed identity must not cross the two markers.
    await renderWithCourts([neighbor, { ...court, name: "New name" }]);

    const renamedButton = getMarkerButton("New name: Available today");
    expect(renamedButton).toBe(originalButton);
    expect(getMarkerButton("Neighbor: Available today")).toBe(neighborButton);
    expect(
      container.querySelector('[aria-label="Old name: Available today"]'),
    ).toBeNull();

    renamedButton.click();
    expect(onSelectCourt).toHaveBeenLastCalledWith("court-1");
  });
});
