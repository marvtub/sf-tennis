import { useEffect, useMemo, useRef } from "react";
import { Layer, Marker, Source, useMap, type MapMouseEvent } from "react-map-gl/mapbox";
import type { GeoJSONSource } from "mapbox-gl";
import type { Table } from "@/lib/tables";

export const tableLayers = ["table-clusters", "table-points"];

export function pickTable(event: MapMouseEvent, select: (id: string | null) => void) {
  const hit = event.features?.[0];
  if (!hit || hit.geometry.type !== "Point") return select(null);
  if (!hit.properties?.cluster) return select(hit.properties?.spot ?? null);
  const map = event.target;
  const source = map.getSource<GeoJSONSource>("tables");
  const [lng, lat] = hit.geometry.coordinates;
  source?.getClusterExpansionZoom(hit.properties.cluster_id, (error, zoom) => {
    if (!error && zoom && map.getSource("tables") === source) {
      map.easeTo({ center: [lng, lat], zoom: zoom + 0.3, duration: 330 });
    }
  });
}

export function TableLayer({ tables, selectedId, search }: { tables: Table[]; selectedId: string | null; search: string }) {
  const { current: map } = useMap();
  const selected = tables.find(t => t.id === selectedId);
  const data = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point>>(() => ({
    type: "FeatureCollection",
    features: tables.map(t => ({
      type: "Feature", geometry: { type: "Point", coordinates: [t.lng, t.lat] },
      properties: { spot: t.id, access: t.access ?? "unknown" },
    })),
  }), [tables]);

  const previous = useRef<{ selected?: Table; search: string }>({ search: "" });
  useEffect(() => {
    if (!map || !tables.length) return;
    const last = previous.current;
    previous.current = { selected, search };
    const { clientWidth: w, clientHeight: h } = map.getContainer();
    if (selected) {
      map.easeTo({ center: [selected.lng, selected.lat], zoom: Math.max(map.getZoom(), 18),
        offset: w < 768 ? [0, -h * 0.28] : [-200, 0], duration: 300 });
      return;
    }
    if (!search && !last.search) {
      // Closing the sheet restores the controls. Keep the point clear of them.
      if (last.selected && w < 768 && map.getZoom() >= 17) {
        map.easeTo({ center: [last.selected.lng, last.selected.lat], offset: [0, 60], duration: 200 });
      }
      return;
    }
    const xs = tables.map(t => t.lng), ys = tables.map(t => t.lat);
    map.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], {
      padding: { left: 36, right: 36, top: Math.min(196, map.getContainer().clientHeight * .42), bottom: 60 },
      maxZoom: 17, duration: 280, retainPadding: false,
    });
  }, [map, search, tables, selected]);

  return <>
    <Source type="geojson" id="tables" data={data} cluster clusterRadius={35} clusterMaxZoom={17}>
      <Layer id="table-clusters" type="circle" filter={["has", "point_count"]} paint={{
        "circle-color": "#0c5046", "circle-stroke-color": "#ffffff", "circle-stroke-width": 2,
        "circle-radius": ["step", ["get", "point_count"], 16, 10, 20, 100, 25],
      }} />
      <Layer id="table-counts" type="symbol" filter={["has", "point_count"]} layout={{
        "text-field": ["to-string", ["get", "point_count"]], "text-size": 13,
        "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"], "text-allow-overlap": true,
      }} paint={{ "text-color": "#e4ff99" }} />
      <Layer id="table-points" type="circle" filter={["!", ["has", "point_count"]]} paint={{
        "circle-color": ["match", ["get", "access"], "public", "#008467", "restricted", "#ac4e24", "#58657a"],
        "circle-radius": 10, "circle-stroke-width": 2.5, "circle-stroke-color": "white",
      }} />
    </Source>
    {selected && <Marker latitude={selected.lat} longitude={selected.lng} style={{ pointerEvents: "none" }}>
      <div className="size-8 rounded-full border-[3px] border-teal-950 bg-lime-300/50 shadow-md" />
    </Marker>}
  </>;
}
