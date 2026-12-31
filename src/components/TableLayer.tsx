import { useEffect, useMemo, useRef } from "react";
import { Layer, Marker, Source, useMap, type MapMouseEvent } from "react-map-gl/mapbox";
import type { GeoJSONSource } from "mapbox-gl";
import { tableColors, type Table } from "@/lib/tables";

// One shared high-DPI icon for all points, including after a map style switch.
function paddleIcon() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(19, 17.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(12, 9.5);
  ctx.rotate(Math.PI / 4);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.7, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-1.9, 6, 3.8, 8, 1);
  ctx.fill();
  ctx.clearRect(-7, 3.7, 14, 1.4);
  return ctx.getImageData(0, 0, 48, 48);
}

export const tableLayers = ["table-clusters", "table-rims"];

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

  useEffect(() => {
    if (!map) return;
    const addPaddle = ({ id }: { id: string }) => {
      if (id === "table-paddle") map.addImage(id, paddleIcon(), { pixelRatio: 2 });
    };
    map.on("styleimagemissing", addPaddle);
    return () => { map.off("styleimagemissing", addPaddle); };
  }, [map]);

  const previous = useRef<{ selected?: Table; search: string }>({ search: "" });
  useEffect(() => {
    if (!map || !tables.length) return;
    const last = previous.current;
    previous.current = { selected, search };
    const { clientWidth: w, clientHeight: h } = map.getContainer();
    if (selected) {
      map.easeTo({ center: [selected.lng, selected.lat], zoom: Math.max(map.getZoom(), 18.5),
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
      <Layer id="table-rims" type="circle" filter={["!", ["has", "point_count"]]} paint={{
        "circle-color": "#082c38", "circle-radius": ["interpolate", ["linear"], ["zoom"], 13, 17, 17, 20],
        "circle-stroke-width": 3, "circle-stroke-color": "#082c38", "circle-stroke-opacity": 0.16,
      }} />
      <Layer id="table-points" type="circle" filter={["!", ["has", "point_count"]]} paint={{
        "circle-color": ["match", ["get", "access"], "public", tableColors.public, "restricted", tableColors.restricted, tableColors.unknown],
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 13, 12, 17, 15],
        "circle-stroke-width": 3, "circle-stroke-color": "white",
      }} />
      <Layer id="table-icons" type="symbol" filter={["!", ["has", "point_count"]]} layout={{
        "icon-image": "table-paddle", "icon-size": ["interpolate", ["linear"], ["zoom"], 13, 0.85, 17, 1],
        "icon-allow-overlap": true, "icon-ignore-placement": true,
      }} />
    </Source>
    {selected && <Marker latitude={selected.lat} longitude={selected.lng} style={{ pointerEvents: "none" }}>
      <div className="size-12 rounded-full border-4 border-lime-300 ring-2 ring-teal-950 shadow-lg" />
    </Marker>}
  </>;
}
