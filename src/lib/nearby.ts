type Point = { lat: number; lng: number };

// Straight-line distance within one city. No route request or device location needed.
export function metres(a: Point, b: Point) {
  const scale = Math.cos((a.lat + b.lat) * Math.PI / 360);
  return Math.hypot(a.lat - b.lat, (a.lng - b.lng) * scale) * 111200;
}

export function distanceLabel(m: number) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}
