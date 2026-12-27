// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CITIES } from "@/lib/constants";
import { useUserLocation } from "./useUserLocation";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("does not prompt by default and ignores results that arrive after revocation", async () => {
  const permission = Object.assign(new EventTarget(), { state: "prompt" });
  const getCurrentPosition = vi.fn();
  vi.stubGlobal("navigator", {
    permissions: { query: async () => permission },
    geolocation: { getCurrentPosition },
  });
  const { result, rerender } = renderHook((city: string) => useUserLocation(city), { initialProps: "sf" });
  await act(async () => {});
  expect(getCurrentPosition).not.toHaveBeenCalled();
  act(() => result.current.requestLocation());
  rerender("berlin");
  expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  act(() => {
    permission.state = "denied";
    permission.dispatchEvent(new Event("change"));
    getCurrentPosition.mock.calls[0][0]({ coords: { latitude: 37, longitude: -122 } });
  });
  expect(result.current).toMatchObject({ status: "denied", isDefault: true, lat: CITIES.berlin.lat });
});

it("does not let an old automatic fix overwrite a newer manual one", async () => {
  const getCurrentPosition = vi.fn();
  vi.stubGlobal("navigator", {
    permissions: { query: async () => ({ state: "granted" }) },
    geolocation: { getCurrentPosition },
  });
  const { result } = renderHook(() => useUserLocation("berlin"));
  await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(1));
  act(() => result.current.requestLocation());
  act(() => {
    getCurrentPosition.mock.calls[1][0]({ coords: { latitude: 52.51, longitude: 13.41 } });
    getCurrentPosition.mock.calls[0][1]({ code: 3 });
  });
  expect(result.current).toMatchObject({ status: "resolved", isDefault: false, lat: 52.51 });
});
