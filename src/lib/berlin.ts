import type { CourtLocation } from "@/types";
import type { Sport } from "./constants";

// Checked 2026-12-27. Count listed courts, not slots or all club facilities.
// Tennis counts reflect the winter season, including temporary covered courts.
const venues = {
  tennis: [
    {
      id: "baeren", name: "SV Berliner Bären",
      address: "Göschenstraße 7–9, 13437 Berlin", lat: 52.596517, lng: 13.329875,
      // https://berlinerbaeren.de/hallenbuchung/ (winter 2026/27)
      accessInfo: "Guests can book indoor courts in winter after registration. Six covered clay courts and two carpet courts. Pay by direct debit.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 8, url: "https://berlinerbaeren.ebusy.de/court-module/502" },
    },
    {
      id: "tcw", name: "TCW Sports Weißensee",
      address: "Roelckestraße 105, 13088 Berlin", lat: 52.565351, lng: 13.459087,
      accessInfo: "Choose Tennis in the Eversports calendar. Book up to 15 days ahead for up to four people per court.",
      booking: { provider: "TCW Sports", setting: "Indoor", courtCount: 5, url: "https://www.tcw-sports.de/#buchen" },
    },
    {
      id: "tennisfreunde", name: "Tennisfreunde Berlin-Mitte",
      address: "Boyenstraße 22, 10115 Berlin", lat: 52.536646, lng: 13.368612,
      accessInfo: "No membership needed. Enter from An der Kieler Brücke.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 3, url: "https://tennisfreunde.ebusy.de/court-module/4" },
    },
    {
      id: "scc", name: "Tennis-Club SCC",
      address: "Waldschulallee 45, 14055 Berlin", lat: 52.499383, lng: 13.262217,
      accessInfo: "Guests can book individual sessions. Four clay courts are covered in winter.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 7, url: "https://tcsccberlin.ebusy.de/court-module/1003?view=WEEK" },
    },
    {
      id: "rot-weiss", name: "LTTC Rot-Weiß",
      address: "Gottfried-von-Cramm-Weg 47–55, 14193 Berlin", lat: 52.48441, lng: 13.259,
      accessInfo: "Winter indoor tennis in Grunewald. Guest booking is available without an account.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 10, url: "https://rot-weiss-berlin.ebusy.de/court-module/1574" },
    },
    {
      id: "treptower", name: "Treptower Teufel",
      address: "Köpenicker Landstraße 186, 12437 Berlin", lat: 52.471303, lng: 13.485141,
      accessInfo: "Three indoor hard courts and two covered clay courts in winter. Outdoor clay in summer. Guest hours are restricted. Include your playing partner when booking.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 5, url: "https://treptower-teufel.ebusy.de/lite-module/1" },
    },
    {
      id: "wittenau", name: "Sportcenter Wittenau",
      address: "Wittenauer Straße 82–86, 13435 Berlin", lat: 52.604915, lng: 13.338842,
      accessInfo: "No membership needed. Rackets available to rent.",
      booking: { provider: "Buchungscloud", setting: "Indoor", courtCount: 2, url: "https://sportcenterwittenau.buchungscloud.de/Platzbuchung/Info-11-tennis" },
    },
    {
      id: "gruen-gold", name: "BTC Grün-Gold 1904",
      address: "Paradestraße 28–32, 12101 Berlin", lat: 52.479079, lng: 13.380474,
      accessInfo: "Guests can register to book individual indoor sessions in Tempelhof. The outdoor calendar is members only.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 4, url: "https://gruen-gold.ebusy.de/court-module/355" },
    },
    {
      id: "sc-brandenburg", name: "SC Brandenburg",
      address: "Harbigstraße 40, 14055 Berlin", lat: 52.500674, lng: 13.25965,
      accessInfo: "Winter dome in Charlottenburg. Book up to seven days ahead by SEPA direct debit. Bring clay court shoes.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 3, url: "https://scbrandenburgberlin.ebusy.de/court-module/20" },
    },
    {
      id: "siemensstadt", name: "SC Siemensstadt",
      address: "Buolstraße 14, 13629 Berlin", lat: 52.545759, lng: 13.257532,
      accessInfo: "Two permanent indoor courts and three in the winter dome. Pay online when booking.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 5, url: "https://scs-berlin.ebusy.de/court-module/1519" },
    },
    {
      id: "siemens-tk", name: "Siemens TK Blau-Gold",
      address: "Schuckertdamm 345, 13629 Berlin", lat: 52.540544, lng: 13.264536,
      accessInfo: "Covered clay courts. Register and wait for the club to activate your account before your first booking.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 2, url: "https://siemens-tk.ebusy.de/court-module/320" },
    },
    {
      id: "oberspree", name: "TC Berlin-Oberspree",
      address: "Bruno-Bürgel-Weg 53, 12439 Berlin", lat: 52.453515, lng: 13.537416,
      accessInfo: "Select Einzelbuchung Gast for guest pricing on courts 3 and 4.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 2, url: "https://tc-oberspree.ebusy.de/court-module/1" },
    },
    {
      id: "frohnau", name: "TC Frohnau",
      address: "Schönfließer Straße 11a, 13465 Berlin", lat: 52.642647, lng: 13.288347,
      accessInfo: "Two permanent indoor courts and three winter dome courts. Choose the non-member rate and list your playing partners.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 5, url: "https://tc-frohnau.ebusy.de/court-module/139" },
    },
    {
      id: "tegel", name: "TC Grün-Weiß-Grün Tegel",
      address: "Gabrielenstraße 74, 13507 Berlin", lat: 52.590431, lng: 13.268555,
      accessInfo: "Guest bookings on artificial grass in one-hour blocks, up to seven days ahead. Check seasonal availability.",
      booking: { provider: "eBuSy", setting: "Outdoor", courtCount: 3, url: "https://tc-gwg.ebusy.de/court-module/1810" },
    },
    {
      id: "tsv-wedding", name: "TSV Berlin-Wedding",
      address: "Volkspark Rehberge, 13351 Berlin", lat: 52.552225, lng: 13.330495,
      accessInfo: "Winter dome shared with BSC Rehberge. Guests can register and book immediately with a card or PayPal.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 2, url: "https://tsv-wedding-tennis.ebusy.de/court-module/342" },
    },
    {
      id: "tib", name: "TiB Sportzentrum",
      address: "Columbiadamm 111, 10965 Berlin", lat: 52.483988, lng: 13.403342,
      accessInfo: "Choose Neue Registrierung (Nichtmitglied) to register as a guest. Smooth, light, non-marking soles required on carpet.",
      booking: { provider: "TiB", setting: "Indoor", courtCount: 2, url: "https://anmeldung.tib1848ev.de/PlanerNeu/Login.aspx" },
    },
    {
      id: "spok", name: "spok Pankow",
      address: "Nordendstraße 56, 13156 Berlin", lat: 52.588965, lng: 13.390865,
      accessInfo: "Two year-round carpet courts and six covered clay courts in winter. Select Einzelplatz buchen on the venue page.",
      booking: { provider: "spok", setting: "Indoor", courtCount: 8, url: "https://spok.de/sport-freizeit/tennis/tennishallen-in-pankow/" },
    },
    {
      id: "blau-gold-steglitz", name: "TK Blau-Gold Steglitz",
      address: "Leonorenstraße 37–39, 12247 Berlin", lat: 52.441522, lng: 13.344455,
      accessInfo: "Guests can book two carpet courts and two covered clay courts after registration. The separate hard court requires club approval.",
      booking: { provider: "eBuSy", setting: "Indoor", courtCount: 4, url: "https://blau-gold-steglitz.ebusy.de/court-module/321" },
    },
  ],
  padel: [
    {
      id: "padelcity", name: "PadelCity Berlin",
      address: "Clara-Jaschke-Straße 3, Berlin", lat: 52.52418, lng: 13.365279,
      accessInfo: "Requires the PadelCity app. Select Court in App buchen for five doubles courts and two singles courts near Hauptbahnhof.",
      booking: { provider: "PadelCity", setting: "Outdoor", courtCount: 7, url: "https://padelcity.de/berlin/", appRequired: true },
    },
    {
      id: "4padel", name: "4PADEL Berlin",
      address: "Königshorster Straße 11–15, 13439 Berlin", lat: 52.599543, lng: 13.348545,
      accessInfo: "Select Einen Court buchen to book online. Five doubles courts and one singles court. Rental equipment available on site.",
      booking: { provider: "4PADEL", setting: "Indoor", courtCount: 6, url: "https://www.4padel.de/nos-centres/95/berlin" },
    },
    {
      id: "padelhaus", name: "Padelhaus (Padel FC)",
      address: "Köpenicker Chaussee 11–14, 10317 Berlin", lat: 52.485249, lng: 13.497318,
      accessInfo: "Five indoor doubles courts, two indoor singles courts and two outdoor doubles courts.",
      booking: { provider: "Playtomic", setting: "Indoor & outdoor", courtCount: 9, indoorCount: 7, url: "https://playtomic.com/clubs/padel-fc" },
    },
    {
      id: "ostkreuz", name: "Padel Berlin Ostkreuz",
      address: "Wiesenweg 1–4, 10365 Berlin", lat: 52.507457, lng: 13.474219,
      accessInfo: "One unheated indoor court and two outdoor courts. All are for doubles.",
      booking: { provider: "Playtomic", setting: "Indoor & outdoor", courtCount: 3, indoorCount: 1, url: "https://playtomic.com/clubs/padel-berlin-ostkreuz" },
    },
    {
      id: "padel-mitte", name: "Padel Mitte",
      address: "Müllerstraße 185, 13353 Berlin", lat: 52.53724, lng: 13.369447,
      accessInfo: "Outdoor doubles courts. Equipment rental available.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 4, url: "https://playtomic.com/clubs/padel-mitte" },
    },
    {
      id: "fuechse", name: "Füchse Berlin",
      address: "Freiheitsweg 18, 13407 Berlin", lat: 52.576096, lng: 13.358406,
      accessInfo: "Outdoor doubles courts in Reinickendorf.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 4, url: "https://playtomic.com/clubs/fuchse-berlin" },
    },
    {
      id: "beachmitte", name: "BeachMitte",
      address: "Caroline-Michaelis-Straße 8, 10115 Berlin", lat: 52.533494, lng: 13.384396,
      accessInfo: "Outdoor doubles courts. Rent rackets at the counter.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 5, url: "https://playtomic.com/clubs/beachmitte" },
    },
    {
      id: "padel-arena", name: "Padel Arena Berlin",
      address: "Haberstraße 18, 12057 Berlin", lat: 52.462564, lng: 13.460779,
      accessInfo: "Thirteen doubles courts and one singles court. Enter from Haberstraße.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 14, url: "https://playtomic.com/clubs/grenzallee-padel" },
    },
    {
      id: "kickerworld", name: "Kickerworld Berlin Spandau",
      address: "Kleine Eiswerderstraße 1, 13599 Berlin", lat: 52.548899, lng: 13.226826,
      accessInfo: "Four doubles courts and one singles court outside the sports hall.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 5, url: "https://playtomic.com/clubs/kickerworld-berlin-gmbh" },
    },
    {
      id: "birgit", name: "Birgit Padel",
      address: "Schleusenufer 3, 10997 Berlin", lat: 52.497655, lng: 13.45081,
      accessInfo: "Enter through the Birgit beer garden in Kreuzberg. Two doubles courts and one singles court.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 3, url: "https://playtomic.com/clubs/kreuzberg-padel" },
    },
    {
      id: "mitte-charlotte", name: "mitte — charlotte",
      address: "Sophie-Charlotten-Straße 14, 14059 Berlin", lat: 52.520019, lng: 13.285965,
      accessInfo: "Indoor doubles courts in Charlottenburg.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 5, url: "https://playtomic.com/clubs/mitte-charlotte" },
    },
    {
      id: "nixe", name: "NIXE Padel",
      address: "Königstraße 4b, 14109 Berlin", lat: 52.420946, lng: 13.167737,
      accessInfo: "Heated indoor doubles courts in Wannsee.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 3, url: "https://playtomic.com/clubs/nixe-padel" },
    },
    {
      id: "padel-factory", name: "Padel Factory",
      address: "Am Gewerbepark 5, 12683 Berlin", lat: 52.521248, lng: 13.567036,
      accessInfo: "Ten indoor doubles courts and two singles courts.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 12, url: "https://playtomic.com/clubs/padel-factory-berlin" },
    },
    {
      id: "padel-lankwitz", name: "Padel Lankwitz",
      address: "Leonorenstraße 37, 12247 Berlin", lat: 52.442849, lng: 13.345597,
      accessInfo: "Outdoor doubles courts in Lankwitz. Check seasonal opening dates.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 4, url: "https://playtomic.com/clubs/padel-lankwitz" },
    },
    {
      id: "padel-neukoelln", name: "Padel Neukölln",
      address: "Oderstraße 182, 12049 Berlin", lat: 52.467998, lng: 13.419232,
      accessInfo: "Outdoor doubles courts. Check the club’s rain policy before booking.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 6, url: "https://playtomic.com/clubs/padel-neukolln" },
    },
    {
      id: "padel-tree", name: "Padel Tree at Playground",
      address: "Adlergestell 105, 12439 Berlin", lat: 52.447322, lng: 13.526818,
      accessInfo: "Outdoor doubles courts in Treptow-Köpenick.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 6, url: "https://playtomic.com/clubs/padel-tree-berlin" },
    },
    {
      id: "padelbros", name: "PadelBros",
      address: "Wittestraße 46, 13509 Berlin", lat: 52.576228, lng: 13.304931,
      accessInfo: "Six doubles courts and two singles courts in northern Berlin.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 8, url: "https://playtomic.com/clubs/padelbros-berlin" },
    },
    {
      id: "pbc", name: "PBC Center",
      address: "Großbeerenstraße 2–10, 12107 Berlin", lat: 52.439074, lng: 13.378657,
      accessInfo: "Four indoor doubles courts and two singles courts in Mariendorf.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 6, url: "https://playtomic.com/clubs/pbc-sports" },
    },
    {
      id: "pdlx", name: "PDLX Berlin",
      address: "Malteserstraße 139, 12277 Berlin", lat: 52.418503, lng: 13.358215,
      accessInfo: "Indoor doubles courts in southern Berlin. Bistro on site.",
      booking: { provider: "Playtomic", setting: "Indoor", courtCount: 4, url: "https://playtomic.com/clubs/pdlx" },
    },
    {
      id: "tio-tio", name: "TIO TIO Rooftop",
      address: "Marktstraße 6, 10317 Berlin", lat: 52.504191, lng: 13.473571,
      accessInfo: "Outdoor doubles courts on the rooftop near Ostkreuz.",
      booking: { provider: "Playtomic", setting: "Outdoor", courtCount: 5, url: "https://playtomic.com/clubs/tio-tio-rooftop" },
    },
  ],
};

export function berlinVenues(sport: Sport): CourtLocation[] {
  if (sport !== "tennis" && sport !== "padel") return [];
  return venues[sport].map((venue) => ({
    ...venue,
    id: `berlin-${venue.id}`,
    hoursOfOperation: "",
    gettingThereInfo: "",
    imageUrl: null,
    availabilityStatus: "external",
    courts: [],
    totalSlotsToday: 0,
    totalSlotsWeek: 0,
  }));
}
