import type { CourtLocation, AvailabilityFilter } from "@/types";

/**
 * Apply availability filters to court locations.
 * Filters the available slots on each court, then recomputes availability status.
 */
export function applyFilter(
  courts: CourtLocation[],
  filter: AvailabilityFilter
): CourtLocation[] {
  const hasFilter = filter.date || filter.weekendOnly || filter.timeFrom || filter.timeTo;
  if (!hasFilter) return courts;

  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  return courts.map((loc) => {
    if (loc.availabilityStatus === "checking" || loc.availabilityStatus === "external") return loc;
    const filteredCourts = loc.courts.map((court) => {
      const filteredSlots = court.availableSlots.filter((slot) => {
        if (filter.date && slot.date !== filter.date) return false;
        if (filter.weekendOnly && !isWeekendDate(slot.date)) return false;
        if (filter.timeFrom && slot.time < filter.timeFrom) return false;
        if (filter.timeTo && slot.time > filter.timeTo) return false;
        return true;
      });

      return { ...court, availableSlots: filteredSlots };
    });

    const totalSlotsToday = filteredCourts.reduce(
      (sum, c) =>
        sum + c.availableSlots.filter((s) => s.date === todayStr).length,
      0
    );
    const totalSlotsWeek = filteredCourts.reduce(
      (sum, c) => sum + c.availableSlots.length,
      0
    );

    let availabilityStatus: CourtLocation["availabilityStatus"];
    if (totalSlotsToday > 0) availabilityStatus = "available";
    else if (totalSlotsWeek > 0) availabilityStatus = "later";
    else availabilityStatus = loc.incomplete ? "unknown" : "full";

    return {
      ...loc,
      courts: filteredCourts,
      totalSlotsToday,
      totalSlotsWeek,
      availabilityStatus,
    };
  });
}

/** Get all unique dates from courts data */
export function getAvailableDates(courts: CourtLocation[]): string[] {
  const dates = new Set<string>();
  for (const loc of courts) {
    for (const court of loc.courts) {
      for (const slot of court.availableSlots) {
        dates.add(slot.date);
      }
    }
  }
  return Array.from(dates).sort();
}

function isWeekendDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}
