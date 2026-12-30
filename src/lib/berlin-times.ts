import type { CourtLocation } from "@/types";

const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short", hourCycle: "h23",
});
export function berlinClock(now: number) {
  const [day, time] = clock.format(now).split(" ");
  return { day, time };
}

export function dayAfter(day: string, offset: number) {
  return new Date(Date.parse(day + "T12:00Z") + offset * 86400000).toISOString().slice(0, 10);
}

export function calendarLink(booking: NonNullable<CourtLocation["booking"]>, day: string) {
  const url = new URL(booking.url);
  if (booking.provider === "Playtomic") url.searchParams.set("date", day);
  if (booking.provider === "eBuSy" && url.pathname.startsWith("/court-module/")) {
    const [year, month, date] = day.split("-");
    url.searchParams.set("selectedDate", `${month}/${date}/${year}`);
    url.searchParams.set("view", "DAY");
  }
  return url.href;
}

export const tableCalendar = "https://sportcenterwittenau.buchungscloud.de/Platzbuchung/Info-12-tischtennis";
export type LiveTimes = { checkedAt: number; starts: string[] };

// Full-court guest prices in euros, not slots or personal membership discounts.
// Time bands use Berlin wall time. Do not extrapolate across seasons or split
// two price bands for a single hour. Holiday rates are only used where published.
const holidays = new Set(["2026-12-25", "2026-12-26", "2027-01-01", "2027-03-08", "2027-03-26", "2027-03-29"]);
export function courtRate(id: string, day: string, hour: number, players: number): number | undefined {
  const weekday = new Date(day + "T12:00Z").getUTCDay();
  const weekend = weekday === 0 || weekday === 6;
  const holiday = holidays.has(day);
  const offDay = weekend || holiday;
  if (hour < 7 || hour > 23 || day < "2026-12-30" || day > "2027-04-11") return;
  if (holiday && !["berlin-tcw", "berlin-wittenau", "berlin-pdlx"].includes(id)) return;
  switch (id) {
    case "berlin-baeren": // https://berlinerbaeren.de/hallenbuchung/ (Nichtmitglieder)
      if (day > "2027-04-02") return;
      if (weekend) return hour < 10 || hour >= 20 ? 21 : 27;
      return hour < 8 ? 21 : hour < 15 ? 23.50 : hour < 21 ? 32 : 27;
    case "berlin-spok": // https://spok.de/spok-preise/ (carpet)
      if (day <= "2027-04-04" && hour >= 8 && hour < 23) return 29;
      break;
    case "berlin-siemensstadt": // https://www.scs-berlin.de/de/sportangebote/tennisplaetze-buchen/tennis-wintersaison/ (dome)
      if (hour >= (weekend ? 8 : 7) && hour < (weekday === 0 ? 20 : 22)) return hour < 16 ? 21 : 26;
      break;
    case "berlin-rot-weiss": // https://www.tennishalle-berlin.de/ (fixed hall)
      if (hour < 22) return weekend ? (hour < 9 ? 29 : 32) : hour < 9 ? 24 : hour < 15 ? 29 : 34;
      break;
    case "berlin-tennisfreunde": // https://tennisfreunde.berlin/#belegung
      if (hour < 22) return hour < 9 || (hour >= 16 && hour < 21) ? 40 : 33;
      break;
    case "berlin-tcw": // https://www.tcw-sports.de/downloads/preisliste.pdf (online)
      if (hour >= 8 && hour < (offDay ? 23 : 24)) return offDay ? 34 : hour < 16 ? 30 : 36;
      break;
    case "berlin-wittenau": // https://sportcenter-wittenau.de/tennis/
      if (hour >= (holiday ? 10 : 8) && hour < (holiday ? 18 : weekend ? 20 : 22)) return offDay ? 32 : hour < 16 ? 28 : 34;
      break;
    case "berlin-pdlx": // https://pdlx.de/preise.html
      if (hour < 8 || (day === "2026-12-31" && hour >= 16) || (day === "2027-01-01" && hour < 14)) return;
      return offDay ? (hour === 8 ? 36 : 44) : hour === 8 ? 24 : hour < 16 ? 36 : 44;
    case "berlin-padel-factory": { // https://www.padelfactory.berlin/court-buchen
      if (hour < 8 || (hour === 23 && weekday !== 5 && weekday !== 6)) return;
      const peak = weekend || hour >= 17;
      return players === 2 ? (peak ? 28 : 22) : (peak ? 40 : 30);
    }
    case "berlin-ostkreuz": // https://padelberlin.de/pricing/ (indoor doubles only)
      if (players !== 4 || hour < (weekend ? 8 : 9) || hour >= 22) return;
      return weekend ? (hour < 10 ? 42 : 46) : hour < 15 ? 50 : 46;
    case "berlin-pbc": { // https://pbc-center.com/prices • starting prices
      if (hour < 9) return;
      const peak = weekend || hour >= 16;
      return players === 2 ? (peak ? 28 : 20) : (peak ? 44 : 36);
    }
  }
}

export function priceWindow(id: string, day: string, earliest: number, players: number, under: number | null) {
  const rates = [];
  for (let hour = earliest; hour < 24; hour++) {
    const total = courtRate(id, day, hour, players);
    if (total !== undefined) rates.push({ hour, each: total / players });
  }
  if (!rates.length) return undefined;
  return rates.filter(r => under == null || r.each < under).sort((a, b) => a.each - b.each || a.hour - b.hour)[0] ?? null;
}
