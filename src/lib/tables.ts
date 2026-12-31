export type Table = {
  id: string;
  lat: number;
  lng: number;
  street: string;
  area: string;
  park?: string;
  access?: "public" | "restricted";
  grounds?: "playground" | "green space";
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
type PhotoEvidence = {
  date: string;
  visible: number;
  net?: string;
  footing: string;
  openAir?: boolean;
  note: string;
};
const observations: Record<string, PhotoEvidence> = {
  "Spielplatz Kirchgasse 14.jpg": {
    date: "May 2024", visible: 2, net: "Perforated nets", footing: "Brick paving",
    openAir: true, note: "The brick strip runs beside a sandy playground, with seating around a tree.",
  },
  "Pitch_in_Berlin_on_2026-05-11.jpg": {
    date: "May 2026", visible: 6, net: "Fixed nets", footing: "Paving slabs",
    openAir: true, note: "The tables line up beside a bench and bins. Leaves and grit are scattered across the paving.",
  },
  "Pitch_in_Berlin_on_2026-04-20.jpg": {
    date: "Apr 2026", visible: 1, net: "Perforated net", footing: "Paving slabs",
    openAir: true, note: "Water was visible on the top and paving. A fence and hedge run along one side.",
  },
  "Pitch_in_Berlin_on_2026-06-09.jpg": {
    date: "Jun 2026", visible: 2, net: "Perforated nets", footing: "Bare ground",
    openAir: true, note: "The tables sit close together between low rails, with dirt and gravel at the playing ends.",
  },
  "Pitch_in_Berlin_on_2026-06-08.jpg": {
    date: "Jun 2026", visible: 1, footing: "Paved ends",
    openAir: true, note: "Uneven dirt beside the paved ends. The side view hides the top and doesn’t show whether the net is intact.",
  },
  "Pitch_in_Berlin_on_2026-05-08.jpg": {
    date: "May 2026", visible: 2, net: "Perforated nets", footing: "Block paving",
    openAir: true, note: "The tables are staggered. A hedge sits close behind the nearer one. A path lamp is visible, but it may not light the tables.",
  },
  "eadde5d5-f3f0-499c-8765-13b25fc6aec1": {
    date: "Sep 2025", visible: 1, net: "Perforated net", footing: "Brick paving",
    note: "Court lines are visible through graffiti. Benches and bike racks line the edge of the play area.",
  },
  "0b76d2ed-5d47-4bae-98d7-6788713598cf": {
    date: "Jan 2026", visible: 1, net: "Solid divider", footing: "Cobbles",
    openAir: true, note: "The table stands near a curb and bike racks. The cobbles look uneven at both ends.",
  },
  "5fb8f94d-f7df-40b2-916f-e48104af1c8f": {
    date: "Jan 2026", visible: 1, net: "Solid divider", footing: "Cobbles",
    openAir: true, note: "Few marks are visible on the pale top. There are bollards and parked cars beyond the table.",
  },
  "cb0909c8-9464-4daf-908a-5835d4707a24": {
    date: "Sep 2025", visible: 1, net: "Perforated net", footing: "Brick paving",
    note: "Pale patches and graffiti cover parts of the top. Benches and low railings line the edge of the paving.",
  },
  "c72b25d6-35b5-4bb3-9650-7c9342a893f8": {
    date: "Aug 2025", visible: 1, net: "Three dividers", footing: "Block paving",
    note: "Three perforated dividers split the round top into thirds. Another table is partly visible by the fence.",
  },
  "bdea0219-8b70-4787-b625-0173d85cfac6": {
    date: "Aug 2025", visible: 1, net: "Fixed metal net", footing: "Brick paving",
    note: "Graffiti covers much of the top. A hedge runs alongside the table, with paving at both ends.",
  },
  "deb6bfbf-2e4f-4a05-9cab-c48f0cabf0f6": {
    date: "Sep 2025", visible: 1, net: "Perforated net", footing: "Reddish pad",
    openAir: true, note: "A low rectangular frame sits close to one end. Benches and trees surround the playing area.",
  },
  "59ea1d03-a9c2-4df3-b2d8-645b693d4d6b": {
    date: "Aug 2025", visible: 1, net: "Perforated net", footing: "Block paving",
    openAir: true, note: "Few marks are visible on the top. A bench sits close behind one end and another runs along the side.",
  },
};

// Reviewed group shots only, never attach a photo by distance. The six
// Carl-von-Ossietzky-Park points are inside one mapped table-tennis pitch.
const sharedCommons: Record<string, string> = {
  n13243293328: "Pitch_in_Berlin_on_2026-05-11.jpg",
  n13243293329: "Pitch_in_Berlin_on_2026-05-11.jpg",
  n13243293330: "Pitch_in_Berlin_on_2026-05-11.jpg",
  n13243293333: "Pitch_in_Berlin_on_2026-05-11.jpg",
  n13243293334: "Pitch_in_Berlin_on_2026-05-11.jpg",
  w1300525463: "Pitch_in_Berlin_on_2026-05-11.jpg",
  n14002566176: "Pitch_in_Berlin_on_2026-06-09.jpg", // Bartningallee pair
  w1155017380: "Pitch_in_Berlin_on_2026-05-08.jpg", // Werftstraße 4 pair
};

function commonsFile(t: Table) {
  return t.commons ?? (t.panorama ? undefined : sharedCommons[t.id]);
}

export function photoNote(t: Table) {
  const id = commonsFile(t) ?? t.panorama ?? "";
  return Object.hasOwn(observations, id) ? observations[id] : undefined;
}

// Asset names are pinned to reviewed images; a newly mapped photo needs a
// license and credit check before it can appear inside the app.
export function tablePhoto(t: Table) {
  if (!photoNote(t)) return;
  const file = commonsFile(t);
  if (file) return {
    src: `/tables/${file.replaceAll(" ", "_").replace(/\.jpg$/, ".webp")}`,
    author: file.startsWith("Pitch_") ? "Shisma" : "SupapleX",
    source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
    cc0: file.startsWith("Pitch_"),
  };
  if (t.panorama) return {
    src: `/tables/${t.panorama}.webp`, author: "ofr1tz / MapComplete",
    source: `https://api.panoramax.xyz/en/index#pic=${encodeURIComponent(t.panorama)}`, cc0: false,
  };
}

export function tableName(t: Table) {
  return t.park || `Near ${t.street}`;
}

export const groundsSource = "https://daten.berlin.de/datensaetze/grunanlagenbestand-berlin-einschliesslich-der-offentlichen-spielplatze-wfs-737fd0a4";
export const tableLegend = { public: "Public table", grounds: "Public grounds", unknown: "Unknown", restricted: "Restricted" };
export const tableColors = { public: "#00785c", grounds: "#2056b3", unknown: "#6935d3", restricted: "#ba3d0a" };

export function tableStatus(t: Table) {
  if (t.school) return "restricted";
  return t.access ?? (t.grounds ? "grounds" : "unknown");
}

export function accessLabel(t: Table) {
  if (t.school) return "School or education grounds";
  if (t.access === "restricted") return "Restricted area";
  if (t.access === "public") return "Public access";
  return t.grounds ? `Public ${t.grounds}` : "Access unknown";
}

export function tableFacts(t: Table) {
  const photo = photoNote(t);
  return [accessLabel(t), t.fee === "yes" ? "Fee applies" : t.fee === "no" && "No fee listed",
    t.net === "no" ? "No net" : t.net === "yes" ? "Net listed" : photo?.net && "Net pictured",
    t.lit === "yes" && "Lit", t.covered === "yes" && "Covered", t.indoor === "yes" && "Indoor",
    t.round && "Round table", siteNote(t) && "Player note", photo && (photo.visible > 1 ? `${photo.visible} tables pictured` : "Photo"),
  ].filter(Boolean).join(" · ");
}

export const tableFilters = {
  all: "All features",
  grounds: "Public grounds",
  condition: "Condition clues",
  net: "Net listed or seen",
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
      case "grounds": return !!t.grounds && !t.school && t.access !== "restricted";
      case "condition": return Boolean(photoNote(t) || t.net === "no" || t.park === "Rudolfplatz");
      case "net": return t.net ? t.net === "yes" : !!photoNote(t)?.net;
      case "free": return t.fee === "no";
      case "shelter": return t.covered === "yes" || t.indoor === "yes";
      case "notes": return Boolean(siteNote(t));
      case "photos": return Boolean(tablePhoto(t));
      case "missing": return t.net === "no";
      default: return t[feature] === "yes";
    }
  });
}
