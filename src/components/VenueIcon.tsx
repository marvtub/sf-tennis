const paths = {
  close: "M6 6l12 12M6 18L18 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  court: "M2 5h20v14H2zM2 8h20M2 16h20M12 4v16M6 8v8M18 8v8M6 12h12",
  guest: "M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M15 10l2 2 5-5",
  walking: "M14 4a1.7 1.7 0 1 1-3.4 0A1.7 1.7 0 1 1 14 4M4 13l2-4 5-2 4 5 4 1M11 7l-2 7 6 3 2 5M9 14l-2 5-4 3",
  driving: "M3 17v-5l3-7h12l3 7v5q0 1-1 1H4q-1 0-1-1M4 11h16M6 14h1M17 14h1M5 18v2M19 18v2",
  transit: "M5 16V6q0-4 7-4t7 4v10q0 2-2 2H7q-2 0-2-2M5 11h14M5 6h14M8 14.5h.3M16 14.5h-.3M8 18l-3 4M16 18l3 4",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  door: "M3 21h18M5 21V4l10-2v19M15 5h4v16M11 12v1",
  camera: "M3 7h4l2-3h6l2 3h4q1 0 1 1v11H2V8q0-1 1-1M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
};

export function VenueIcon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} className="shrink-0" viewBox="0 0 24 24"
      stroke="currentColor" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
