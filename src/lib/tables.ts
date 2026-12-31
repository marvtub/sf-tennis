export type Table = {
  id: string;
  lat: number;
  lng: number;
  street: string;
  area: string;
  park?: string;
  access?: "public" | "restricted";
  school?: boolean;
  fee?: "yes" | "no";
  lit?: "yes" | "no";
  covered?: "yes" | "no";
  indoor?: "yes" | "no";
  wheelchair?: "yes" | "limited" | "no";
  material?: string;
  ground?: string;
  net?: "yes" | "no";
  netMaterial?: string;
  checked?: string;
  round?: boolean;
  commons?: string;
  panorama?: string;
};

export const guide = "https://www.the-berliner.com/berlin/where-to-play-table-tennis-ping-pong/";
// These are observations about a site, never inspections of individual pins.
const siteNotes: Record<string, string> = {
  Rudolfplatz: "A player praised the quality of two tables on the square. Their current condition is unknown.",
  Böcklerpark: "Several spots to try. One corner gets sun late into the evening.",
  "Böhmischer Platz": "A lively square where local players come for competitive games.",
  "Strandbad Wannsee": "Combine a game with a swim. Check lido admission and opening dates first.",
  "Franz-Klühs-Straße": "A tucked-away pair of tables away from the busiest part of Kreuzberg.",
  "Kurländer Allee": "A stop by the woods on the way to Teufelsee.",
  "Lichtenrader Straße": "A quiet courtyard near Tempelhofer Feld. The guide asks players to stop by 20:00.",
};

export function siteNote(t: Table) {
  return siteNotes[t.park ?? ""] ?? siteNotes[t.street];
}

// Visual observations only. Key by the reviewed photo, so replacing a photo
// in OSM can't silently attach an old observation to new evidence.
const observations: Record<string, string> = {
  "Spielplatz Kirchgasse 14.jpg": "May 2024 · Two tables on brick paving. The nearer one has a rigid perforated net.",
  "Pitch_in_Berlin_on_2026-05-11.jpg": "May 2026 · A row of tables with fixed nets. Some leaves and debris on the paved playing area.",
  "Pitch_in_Berlin_on_2026-04-20.jpg": "Apr 2026 · A rigid net and paved ends. Water was visible on the tabletop and paving.",
  "Pitch_in_Berlin_on_2026-06-09.jpg": "Jun 2026 · Two tables with fixed nets on bare ground. Some markings on the nearer table.",
  "Pitch_in_Berlin_on_2026-06-08.jpg": "Jun 2026 · Concrete pads at the ends, with uneven dirt along the sides. The photo doesn’t show the top clearly.",
  "Pitch_in_Berlin_on_2026-05-08.jpg": "May 2026 · Two tables with fixed nets on paving. Some graffiti on the edges.",
  "eadde5d5-f3f0-499c-8765-13b25fc6aec1": "Sep 2025 · A metal net, visible court lines and graffiti across the playing surface.",
  "0b76d2ed-5d47-4bae-98d7-6788713598cf": "Jan 2026 · A solid divider on a pale table. Uneven cobbles underfoot, close to the street.",
  "5fb8f94d-f7df-40b2-916f-e48104af1c8f": "Jan 2026 · A solid divider and few visible surface marks. The playing area is cobbled.",
  "cb0909c8-9464-4daf-908a-5835d4707a24": "Sep 2025 · A rigid metal net. Pale patches and graffiti across the top.",
  "c72b25d6-35b5-4bb3-9650-7c9342a893f8": "Aug 2025 · A round three-player table with three metal dividers and heavy surface markings.",
  "bdea0219-8b70-4787-b625-0173d85cfac6": "Aug 2025 · A fixed metal net and paving at both ends. Graffiti covers much of the top.",
  "deb6bfbf-2e4f-4a05-9cab-c48f0cabf0f6": "Sep 2025 · A fixed net on a shaded table. Loose ground and leaves around the playing area.",
  "59ea1d03-a9c2-4df3-b2d8-645b693d4d6b": "Aug 2025 · Few visible marks on the top and a rigid net. A bench sits close behind one end.",
};

export function photoNote(t: Table) {
  const id = t.commons ?? t.panorama ?? "";
  return Object.hasOwn(observations, id) ? observations[id] : undefined;
}

// Asset names are pinned to reviewed images; a newly mapped photo needs a
// license and credit check before it can appear inside the app.
export function tablePhoto(t: Table) {
  if (!photoNote(t)) return;
  if (t.commons) return {
    src: `/tables/${t.commons.replaceAll(" ", "_").replace(/\.jpg$/, ".webp")}`,
    author: t.commons.startsWith("Pitch_") ? "Shisma" : "SupapleX",
    source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(t.commons)}`,
    cc0: t.commons.startsWith("Pitch_"),
  };
  if (t.panorama) return {
    src: `/tables/${t.panorama}.webp`, author: "ofr1tz / MapComplete",
    source: `https://api.panoramax.xyz/en/index#pic=${encodeURIComponent(t.panorama)}`, cc0: false,
  };
}

export function tableName(t: Table) {
  return t.park || `Near ${t.street}`;
}

export const tableColors = { public: "#00785c", unknown: "#6935d3", restricted: "#ba3d0a" };

export function accessLabel(t: Table) {
  if (t.school) return "School or education grounds";
  return t.access === "public" ? "Public access" : t.access === "restricted" ? "Restricted area" : "Access unknown";
}

export function tableFacts(t: Table) {
  return [accessLabel(t), t.fee === "yes" ? "Fee applies" : t.fee === "no" && "No fee listed",
    t.net === "no" ? "No net" : t.net === "yes" && "Net listed",
    t.lit === "yes" && "Lit", t.covered === "yes" && "Covered", t.indoor === "yes" && "Indoor",
    t.round && "Round table", siteNote(t) && "Player note", photoNote(t) && "Photo",
  ].filter(Boolean).join(" · ");
}

export const tableFilters = {
  all: "All features",
  condition: "Condition clues",
  net: "Net listed",
  lit: "Lighting",
  free: "No fee listed",
  shelter: "Under cover",
  wheelchair: "Wheelchair access",
  notes: "Player notes",
  photos: "Site photos",
  missing: "Missing net",
};
export type TableFilter = keyof typeof tableFilters;

function normalize(text: string) {
  return text.toLowerCase().replaceAll("ß", "ss").normalize("NFD").replace(/\p{M}/gu, "");
}

export type TableAccess = "hide-restricted" | "public" | "all";
export function filterTables(tables: Table[], query: string, feature: TableFilter, access: TableAccess) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return tables.filter(t => {
    if (access !== "all" && (t.school || t.access === "restricted")) return false;
    if (access === "public" && t.access !== "public") return false;
    if (words.length) {
      const address = normalize(`${t.park ?? ""} ${t.street} ${t.area} ${t.id}`);
      if (!words.every(word => address.includes(word))) return false;
    }
    switch (feature) {
      case "all": return true;
      case "condition": return Boolean(photoNote(t) || t.net === "no" || t.park === "Rudolfplatz");
      case "free": return t.fee === "no";
      case "shelter": return t.covered === "yes" || t.indoor === "yes";
      case "notes": return Boolean(siteNote(t));
      case "photos": return Boolean(tablePhoto(t));
      case "missing": return t.net === "no";
      default: return t[feature] === "yes";
    }
  });
}
