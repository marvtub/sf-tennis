import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterTables, photoNote, siteNote, tableFacts, tablePhoto, type Table } from "./tables";
import { berlinVenues } from "./berlin";
import { CITIES } from "./constants";
import { metres } from "./nearby";

const snapshot = JSON.parse(readFileSync("public/berlin-tables.json", "utf8"));
const tables: Table[] = snapshot.tables;

describe("Berlin table snapshot", () => {
  it("keeps attributed, unique Berlin features separate from booking data", () => {
    expect(snapshot.source).toContain("OpenStreetMap contributors");
    expect(snapshot.license).toContain("ODbL");
    expect(tables).toHaveLength(2592);
    expect(new Set(tables.map(t => t.id)).size).toBe(tables.length);
    expect(tables.every(t => /^[nw]\d+$/.test(t.id) && t.area && t.street && metres(t, CITIES.berlin) < 32000)).toBe(true);
    expect(tables.some(t => t.id === "n10893965531")).toBe(false); // demolished
    expect(berlinVenues("ping-pong")).toEqual([]);
    expect(Object.keys(CITIES).filter(city => CITIES[city].sports.includes("ping-pong"))).toEqual(["berlin"]);
  });

  it("does not infer public access or usable nets from missing tags or check dates", () => {
    const publicSpots = filterTables(tables, "", "all", "public");
    expect(publicSpots).toHaveLength(451);
    expect(tables.filter(t => t.school)).toHaveLength(382);
    expect(filterTables(tables, "", "all", "hide-restricted")).toHaveLength(2091);
    expect(filterTables(tables, "", "all", "hide-restricted").some(t => t.school || t.access === "restricted")).toBe(false);
    expect(publicSpots.every(t => t.access === "public")).toBe(true);
    expect(filterTables(tables, "", "missing", "all")).toHaveLength(4);
    expect(filterTables(tables, "", "net", "all")).toHaveLength(55);
    const [spot] = filterTables(tables, "Rudolfplatz", "notes", "all");
    expect(siteNote(spot)).toMatch(/quality/);
    expect(tableFacts(spot)).toContain("Access unknown");
    expect(filterTables([spot], "", "net", "all")).toEqual([]);
    expect(filterTables([spot], "", "all", "public")).toEqual([]);
  });

  it("matches local spellings and anchors visual observations to their original source", () => {
    expect(filterTables(tables, "Bohmischer Platz Neukolln", "free", "public")).toHaveLength(2);
    const [spot] = filterTables(tables, "simplonstrasse", "lit", "public");
    expect(spot.id).toBe("n4452242191");
    expect(photoNote(spot)).toMatch(/Aug 2025/);
    expect(photoNote({ ...spot, panorama: "another-photo" })).toBeUndefined();
    expect(tables.filter(photoNote)).toHaveLength(15);
    expect(filterTables(tables, "", "condition", "all")).toHaveLength(20);
    const photos = filterTables(tables, "", "photos", "hide-restricted");
    expect(photos).toHaveLength(15);
    for (const t of photos) {
      const image = tablePhoto(t)!;
      expect(image.author).toBeTruthy();
      expect(readFileSync(`public${image.src}`).subarray(8, 12).toString()).toBe("WEBP");
    }
  });
});
