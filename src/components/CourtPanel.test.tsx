// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { CourtLocation } from "@/types";
import { berlinVenues } from "@/lib/berlin";
import { CourtPanel, hasWinterRates } from "./CourtPanel";
import { VenueCover } from "./VenueCover";

const location: CourtLocation = {
  id: "alice-marble",
  name: "Alice Marble",
  lat: 37.801,
  lng: -122.42,
  address: "Greenwich Street",
  hoursOfOperation: "",
  accessInfo: "Free to use",
  gettingThereInfo: "Near the bus stop",
  imageUrl: null,
  courts: [],
  availabilityStatus: "available",
  totalSlotsToday: 2,
  totalSlotsWeek: 4,
};

afterEach(() => {
  cleanup();
});

function renderPanel(hoursOfOperation: string) {
  return renderToStaticMarkup(
    <CourtPanel
      location={{ ...location, hoursOfOperation }}
      travelTime={null}
      onClose={() => {}}
      originLat={37.77}
      originLng={-122.42}
    />,
  );
}

describe("CourtPanel", () => {
  it("only applies Tennisfreunde rates through the final evening in Berlin", () => {
    const id = "berlin-tennisfreunde";
    expect(hasWinterRates(id, Date.parse("2026-11-08T22:59:59Z"))).toBe(false);
    expect(hasWinterRates(id, Date.parse("2026-11-08T23:00:00Z"))).toBe(true);
    expect(hasWinterRates("berlin-spok", Date.parse("2027-01-05"))).toBe(false);
    expect(hasWinterRates(id, Date.parse("2027-04-11T21:59:59Z"))).toBe(true);
    expect(hasWinterRates(id, Date.parse("2027-04-11T22:00:00Z"))).toBe(false);
  });

  it("keeps preview notes with their Playtomic image, never the court illustration", () => {
    const previews = berlinVenues("padel").filter(v => v.booking?.provider === "Playtomic");
    expect(previews).toHaveLength(18);
    for (const venue of previews) {
      const markup = renderToStaticMarkup(<VenueCover location={venue} sport="padel" />);
      expect(markup).toContain("In the preview:");
      if (venue.id === "berlin-pdlx") expect(markup).toMatch(/logo/i);
      if (venue.id === "berlin-pbc") expect(markup).toMatch(/exterior|building/i);
    }
    expect(renderToStaticMarkup(<VenueCover location={location} sport="tennis" />)).not.toContain("figcaption");
  });

  it("omits the hours row when hours are unavailable", () => {
    const markup = renderPanel("");

    expect(markup).not.toContain("Hours:");
    expect(markup).toContain("Getting there:");
    expect(markup).toContain("Access:");
  });

  it("shows the hours row when hours are available", () => {
    const markup = renderPanel("8am–8pm");

    expect(markup).toContain("Hours:");
    expect(markup).toContain("8am–8pm");
  });

  it("exposes court details as a region named by the court heading", () => {
    render(
      <CourtPanel
        location={location}
        travelTime={null}
        onClose={vi.fn()}
        originLat={37.77}
        originLng={-122.42}
      />,
    );

    const panel = screen.getByRole("region", { name: "Alice Marble" });
    const heading = screen.getByRole("heading", { name: "Alice Marble" });

    expect(panel.getAttribute("aria-labelledby")).toBe(heading.id);
  });
});
