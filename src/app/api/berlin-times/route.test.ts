import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET } from "./route";

const now = Date.parse("2026-12-30T16:00Z");
const request = (sport: string) => GET(new Request(`https://example.com/api/berlin-times?sport=${sport}`));
const occupied = '<td class="booking_occupied">Belegt</td>';
const free = '<td class="booking_free" data-appointment="1798650000"> Buchbar </td>';
function calendar(cells: string, tennis = true) {
  return `<input id="Appointment" value="30.12.2026"><option selected="selected" value="${tennis ? '11">Tennis' : '12">Tischtennis'}</option>
    <table id="BookingTable"><tbody><tr><td><span class="time-start">18:00</span>(${tennis ? 60 : 45} Min.)</td>${cells}</tr></tbody></table>`;
}
const fetchPage = vi.fn();
beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(now);
  vi.stubGlobal("fetch", fetchPage.mockReset());
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("returns unique future openings for the requested sport and fixed calendar only", async () => {
  fetchPage.mockResolvedValueOnce(new Response(calendar(free + free + occupied, false)));
  const res = await request("ping-pong");
  expect(await res.json()).toEqual({ checkedAt: now, starts: ["18:00"] });
  expect(fetchPage).toHaveBeenCalledWith(expect.stringMatching(/Info-12-tischtennis$/), expect.objectContaining({ redirect: "error" }));
  expect(res.headers.get("Cache-Control")).toContain("s-maxage=45");
});

it("distinguishes known occupied or elapsed times from calendar failures", async () => {
  fetchPage.mockResolvedValueOnce(new Response(calendar(occupied + occupied)));
  expect(await (await request("tennis")).json()).toEqual({ checkedAt: now, starts: [] });
  vi.mocked(Date.now).mockReturnValue(now + 3600000);
  fetchPage.mockResolvedValueOnce(new Response(calendar(free + free)));
  expect((await (await request("tennis")).json()).starts).toEqual([]);
});

it("does not return misleading partial data on provider changes or failure", async () => {
  const valid = calendar(free + occupied);
  for (const html of [calendar(free), calendar(free.repeat(3), false), valid.replace("30.12", "31.12"),
    valid.replace("1798650000", "1798653600"), valid.replace("Buchbar", "Gesperrt"), valid.replace("60 Min", "30 Min"),
    valid.replace("<tbody>", "<tbody><tr><td>changed</td></tr>")]) {
    fetchPage.mockResolvedValueOnce(new Response(html));
    const res = await request("tennis");
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  }
  fetchPage.mockRejectedValueOnce(Error("timeout"));
  expect((await request("tennis")).status).toBe(502);
});

it("rejects unsupported sports without contacting a provider", async () => {
  expect((await request("padel")).status).toBe(400);
  expect(fetchPage).not.toHaveBeenCalled();
});
