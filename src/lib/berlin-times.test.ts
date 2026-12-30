import { describe, expect, it } from "vitest";
import { berlinVenues } from "./berlin";
import { berlinClock, calendarLink, courtRate, dayAfter, priceWindow } from "./berlin-times";

const workday = "2027-01-04";
const sunday = "2027-01-03";

describe("Berlin calendar links and guest prices", () => {
  it("uses Berlin dates at midnight, year change and daylight saving", () => {
    expect(berlinClock(Date.parse("2026-12-31T23:00Z"))).toEqual({ day: "2027-01-01", time: "00:00" });
    expect(dayAfter("2026-12-31", 3)).toBe(sunday);
    expect(berlinClock(Date.parse("2027-03-28T01:00Z")).time).toBe("03:00");
  });

  it("preselects dates only where the provider supports them", () => {
    const clubs = [...berlinVenues("tennis"), ...berlinVenues("padel")];
    const calendar = (id: string) => new URL(calendarLink(clubs.find(c => c.id === `berlin-${id}`)!.booking!, sunday));
    expect(calendar("pdlx").searchParams.get("date")).toBe(sunday);
    expect(calendar("scc").searchParams.get("selectedDate")).toBe("01/03/2027");
    expect(calendar("scc").searchParams.get("view")).toBe("DAY");
    expect(calendar("wittenau").search).toBe("");
    expect(clubs.filter(c => priceWindow(c.id, workday, 18, 4, null))).toHaveLength(11);
  });

  it("uses upfront prices, strict limits and the cheapest later whole hour", () => {
    expect(priceWindow("berlin-pdlx", workday, 18, 4, 10)).toBeNull();
    expect(priceWindow("berlin-pdlx", workday, 18, 4, 15)).toEqual({ hour: 18, each: 11 });
    expect(priceWindow("berlin-tcw", workday, 8, 2, 15)).toBeNull();
    expect(priceWindow("berlin-baeren", workday, 18, 2, 15)).toEqual({ hour: 21, each: 13.5 });
    expect(priceWindow("berlin-spok", workday, 22, 2, 15)).toEqual({ hour: 22, each: 14.5 });
    expect(priceWindow("berlin-tennisfreunde", workday, 18, 2, null)).toEqual({ hour: 21, each: 16.5 });
    expect(priceWindow("berlin-scc", workday, 18, 2, null)).toBeUndefined();
  });

  it("respects hours, special closures and the end of each reviewed season", () => {
    expect(courtRate("berlin-pdlx", "2026-12-31", 16, 4)).toBeUndefined();
    expect(courtRate("berlin-pdlx", "2027-01-01", 13, 4)).toBeUndefined();
    expect(courtRate("berlin-wittenau", "2027-03-08", 13, 2)).toBe(32);
    expect(courtRate("berlin-wittenau", "2027-03-08", 18, 2)).toBeUndefined();
    expect(courtRate("berlin-siemensstadt", sunday, 20, 2)).toBeUndefined();
    expect(courtRate("berlin-spok", "2027-04-05", 12, 4)).toBeUndefined();
    expect(courtRate("berlin-tcw", "2027-04-12", 12, 4)).toBeUndefined();
  });

  it("distinguishes singles, doubles and peak hours", () => {
    expect(courtRate("berlin-pbc", workday, 15, 2)).toBe(20);
    expect(courtRate("berlin-pbc", workday, 16, 2)).toBe(28);
    expect(courtRate("berlin-pbc", sunday, 10, 4)).toBe(44);
    expect(courtRate("berlin-padel-factory", workday, 16, 4)).toBe(30);
    expect(courtRate("berlin-padel-factory", workday, 17, 4)).toBe(40);
    expect(courtRate("berlin-ostkreuz", sunday, 9, 4)).toBe(42);
    expect(courtRate("berlin-ostkreuz", sunday, 9, 2)).toBeUndefined();
  });
});
