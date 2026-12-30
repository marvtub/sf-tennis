import { berlinVenues } from "@/lib/berlin";
import { berlinClock, tableCalendar } from "@/lib/berlin-times";

const tennisCalendar = berlinVenues("tennis").find(v => v.id === "berlin-wittenau")!.booking!.url;

// Read only the guest calendar's default day. No booking form, cookies,
// arbitrary destinations or raw provider HTML are passed through.
export async function GET(request: Request) {
  const sport = new URL(request.url).searchParams.get("sport");
  if (sport !== "tennis" && sport !== "ping-pong") {
    return Response.json({ error: "Unsupported sport" }, { status: 400 });
  }
  try {
    const response = await fetch(sport === "tennis" ? tennisCalendar : tableCalendar, {
      redirect: "error", signal: AbortSignal.timeout(6000), cache: "no-store",
    });
    if (!response.ok) throw Error();
    const html = await response.text();
    const checkedAt = Date.now();
    const { day, time } = berlinClock(checkedAt);
    const date = html.match(/id="Appointment"[^>]*value="(\d{2}\.\d{2}\.\d{4})"/)?.[1];
    const table = html.match(/<table id="BookingTable"[^>]*>([\s\S]*?)<\/table>/)?.[1].match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
    const tennis = sport === "tennis";
    if (!table || date !== day.split("-").reverse().join(".") ||
      !html.includes(tennis ? 'selected="selected" value="11">Tennis<' : 'selected="selected" value="12">Tischtennis<')) throw Error();
    const starts = new Set<string>();
    const rows = [...table.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)];
    if (!rows.length || rows.length !== table.match(/<tr\b/g)?.length) throw Error();
    for (const [row] of rows) {
      const start = row.match(/class="time-start">((?:[01]\d|2[0-3]):[0-5]\d)</)?.[1];
      if (!start || !row.includes(tennis ? "(60 Min.)" : "(45 Min.)")) throw Error();
      if (start <= time) continue;
      const cells = [...row.matchAll(/<td class="booking_(\w+)"([^>]*)>\s*([^<]*?)\s*<\/td>/g)];
      if (cells.length !== (tennis ? 2 : 3)) throw Error();
      for (const [, status, attributes, text] of cells) {
        if (status === "occupied" && text === "Belegt") continue;
        const stamp = attributes.match(/data-appointment=['"](\d{10})['"]/)?.[1];
        if (!stamp || status !== "free" || text !== "Buchbar") throw Error();
        const slot = berlinClock(Number(stamp) * 1000);
        if (slot.day !== day || slot.time !== start) throw Error();
        starts.add(start);
      }
    }
    return Response.json({ checkedAt, starts: [...starts].sort() }, { headers: { "Cache-Control": "public, max-age=15, s-maxage=45" } });
  } catch {
    return Response.json({ error: "Check the club calendar" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
