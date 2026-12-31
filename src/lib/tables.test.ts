import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filterTables, photoNote, siteNote, tableFacts, tablePhoto, tableStatus, type Table } from "./tables";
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
    expect(tables.filter(t => t.net === "yes")).toHaveLength(55);
    expect(filterTables(tables, "", "net", "all")).toHaveLength(74);
    const [spot] = filterTables(tables, "Rudolfplatz", "notes", "all");
    expect(siteNote(spot)).toMatch(/quality/);
    expect(tableFacts(spot)).toContain("Public green space");
    expect(filterTables([spot], "", "net", "all")).toEqual([]);
    expect(filterTables([spot], "", "all", "public")).toEqual([]);
  });

  it("separates municipal land designation from table access, even at playgrounds", () => {
    expect(snapshot.groundsSource).toContain("dl-de-zero-2.0");
    const grounds = filterTables(tables, "", "grounds", "all");
    expect(grounds).toHaveLength(1154);
    expect(grounds.filter(t => tableStatus(t) === "grounds")).toHaveLength(804);
    expect(grounds.every(t => !t.school && t.access !== "restricted")).toBe(true);
    expect(tables.filter(t => tableStatus(t) === "unknown")).toHaveLength(836);
    const pair = filterTables(tables, "Kirchgasse", "photos", "hide-restricted");
    expect(pair).toHaveLength(2);
    expect(pair.every(t => t.grounds === "playground" && !t.access)).toBe(true);
    expect(filterTables(pair, "", "all", "public")).toEqual([]);
    expect(tableStatus({ ...pair[0], school: true })).toBe("restricted");
  });

  it("matches local spellings and anchors visual observations to their original source", () => {
    expect(filterTables(tables, "Bohmischer Platz Neukolln", "free", "public")).toHaveLength(2);
    const [spot] = filterTables(tables, "simplonstrasse", "lit", "public");
    expect(spot.id).toBe("n4452242191");
    expect(photoNote(spot)).toMatchObject({ date: "Aug 2025", visible: 1, net: "Fixed metal net" });
    expect(photoNote({ ...spot, panorama: "another-photo" })).toBeUndefined();
    expect(tables.filter(photoNote)).toHaveLength(23);
    expect(filterTables(tables, "", "condition", "all")).toHaveLength(28);
    const photos = filterTables(tables, "", "photos", "hide-restricted");
    expect(photos).toHaveLength(23);
    expect(new Set(photos.map(t => tablePhoto(t)!.src)).size).toBe(14);
    expect(photos.filter(t => !t.net && photoNote(t)?.net)).toHaveLength(19);
    const row = photos.find(t => t.id === "n13243293335")!;
    expect(tableFacts(row)).toContain("6 tables pictured");
    const area = tables.find(t => t.id === "w1300525463")!;
    expect(tablePhoto(area)).toEqual(tablePhoto(row));
    expect(photoNote({ ...area, panorama: "another-photo" })).toBeUndefined();
    expect(photoNote({ ...area, id: "unreviewed" })).toBeUndefined();
    expect(filterTables([row], "", "net", "hide-restricted")).toEqual([row]);
    expect(filterTables([{ ...row, net: "no" }], "", "net", "all")).toEqual([]);
    const side = photos.find(t => t.id === "n4994906396")!;
    expect(photoNote(side)?.net).toBeUndefined();
    expect(filterTables([side], "", "missing", "all")).toEqual([]);
    expect(filterTables([side], "", "net", "all")).toEqual([]);
    for (const t of photos) {
      const image = tablePhoto(t)!;
      expect(image.author).toBeTruthy();
      expect(readFileSync(`public${image.src}`).subarray(8, 12).toString()).toBe("WEBP");
    }
  });
});
