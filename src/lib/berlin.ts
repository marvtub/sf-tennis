import type { CourtLocation } from "@/types";
import type { Sport } from "./constants";

// Venue calendars checked 2026-12-27. No per-court rec.us IDs or live inventory.
const venues = {
  tennis: [
    {
      id: "berlin-tennisfreunde",
      name: "Tennisfreunde Berlin-Mitte",
      address: "Boyenstraße 22, 10115 Berlin",
      lat: 52.536646,
      lng: 13.368612,
      accessInfo: "Three indoor courts. No membership needed. Enter from An der Kieler Brücke.",
      booking: {
        provider: "eBuSy",
        setting: "Indoor",
        url: "https://tennisfreunde.ebusy.de/court-module/4",
      },
    },
    {
      id: "berlin-scc",
      name: "Tennis-Club SCC",
      address: "Waldschulallee 45, 14055 Berlin",
      lat: 52.499383,
      lng: 13.262217,
      accessInfo: "Guests can book individual sessions. Clay courts are covered in winter.",
      booking: {
        provider: "eBuSy",
        setting: "Indoor",
        url: "https://tcsccberlin.ebusy.de/court-module/1003?view=WEEK",
      },
    },
    {
      id: "berlin-rot-weiss",
      name: "LTTC Rot-Weiß",
      address: "Gottfried-von-Cramm-Weg 47–55, 14193 Berlin",
      lat: 52.48441,
      lng: 13.259,
      accessInfo:
        "Winter indoor tennis in Grunewald. Guest booking is available without an account.",
      booking: {
        provider: "eBuSy",
        setting: "Indoor",
        url: "https://rot-weiss-berlin.ebusy.de/court-module/1574",
      },
    },
    {
      id: "berlin-treptower",
      name: "Treptower Teufel",
      address: "Köpenicker Landstraße 186, 12437 Berlin",
      lat: 52.471303,
      lng: 13.485141,
      accessInfo:
        "Indoor hard courts year-round and outdoor clay in summer. Guest hours are restricted. Include your playing partner when booking.",
      booking: {
        provider: "eBuSy",
        setting: "Indoor & outdoor",
        url: "https://treptower-teufel.ebusy.de/lite-module/1",
      },
    },
    {
      id: "berlin-wittenau",
      name: "Sportcenter Wittenau",
      address: "Wittenauer Straße 82–86, 13435 Berlin",
      lat: 52.604915,
      lng: 13.338842,
      accessInfo: "No membership needed. Rackets available to rent.",
      booking: {
        provider: "Buchungscloud",
        setting: "Indoor",
        url: "https://sportcenterwittenau.buchungscloud.de/Platzbuchung/Info-11-tennis",
      },
    },
  ],
  padel: [
    {
      id: "berlin-padelhaus",
      name: "Padelhaus (Padel FC)",
      address: "Köpenicker Chaussee 11–14, 10317 Berlin",
      lat: 52.485249,
      lng: 13.497318,
      accessInfo:
        "Five indoor doubles courts, two indoor singles courts and two outdoor doubles courts.",
      booking: {
        provider: "Playtomic",
        setting: "Indoor & outdoor",
        url: "https://playtomic.com/clubs/padel-fc",
      },
    },
    {
      id: "berlin-ostkreuz",
      name: "Padel Berlin Ostkreuz",
      address: "Wiesenweg 1–4, 10365 Berlin",
      lat: 52.507457,
      lng: 13.474219,
      accessInfo: "One unheated indoor court and two outdoor courts. All are for doubles.",
      booking: {
        provider: "Playtomic",
        setting: "Indoor & outdoor",
        url: "https://playtomic.com/clubs/padel-berlin-ostkreuz",
      },
    },
    {
      id: "berlin-padel-mitte",
      name: "Padel Mitte",
      address: "Müllerstraße 185, 13353 Berlin",
      lat: 52.53724,
      lng: 13.369447,
      accessInfo: "Four outdoor doubles courts. Equipment rental available.",
      booking: {
        provider: "Playtomic",
        setting: "Outdoor",
        url: "https://playtomic.com/clubs/padel-mitte",
      },
    },
    {
      id: "berlin-fuechse",
      name: "Füchse Berlin",
      address: "Freiheitsweg 18, 13407 Berlin",
      lat: 52.576096,
      lng: 13.358406,
      accessInfo: "Four outdoor doubles courts in Reinickendorf.",
      booking: {
        provider: "Playtomic",
        setting: "Outdoor",
        url: "https://playtomic.com/clubs/fuchse-berlin",
      },
    },
  ],
};

export function berlinVenues(sport: Sport): CourtLocation[] {
  if (sport === "pickleball") return [];
  return venues[sport].map((venue) => ({
    ...venue,
    hoursOfOperation: "",
    gettingThereInfo: "",
    imageUrl: null,
    availabilityStatus: "external",
    courts: [],
    totalSlotsToday: 0,
    totalSlotsWeek: 0,
  }));
}
