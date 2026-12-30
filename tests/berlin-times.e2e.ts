import { expect, test } from "@playwright/test";

const now = new Date("2027-01-04T15:05:00Z");
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(now); });

test("padel prices respect the upfront split, not later Classic credit", async ({ page }) => {
  await page.goto("/?city=berlin&sport=padel&times=1");
  const dialog = page.getByRole("dialog", { name: "Find a time" });
  await expect(dialog).toContainText("Guest prices · not confirmed slots");
  await dialog.getByLabel("Indoor only").check();
  await dialog.getByLabel("USC Classic").check();
  const price = dialog.getByLabel(/Per player/);
  await price.selectOption("15");
  const pdlx = dialog.getByRole("button", { name: /PDLX/ });
  await expect(pdlx).toContainText("€11 each at 18:00");
  await expect(pdlx).toContainText("€9 wallet credit");
  await expect(dialog.getByRole("button", { name: /PBC Center/ })).toContainText("From €11");
  await expect(dialog.getByRole("link", { name: /Search live padel/ })).toHaveAttribute("href", /padelmia.*date=2027-01-04&time=at-18:00/);
  await price.selectOption("10");
  await expect(pdlx).toHaveCount(0);
  await price.selectOption("15");
  await dialog.getByRole("combobox", { name: "Players" }).selectOption("2");
  await expect(dialog.getByRole("button", { name: /PBC Center/ })).toContainText("From €14");
  await dialog.getByRole("combobox", { name: "Day" }).selectOption("2027-01-05");
  await expect(dialog.getByRole("link", { name: /Check PBC/ })).toHaveAttribute("href", /pbc-sports\?date=2027-01-05/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page).not.toHaveURL(/times=/);
  await expect(page).toHaveURL(/usc=classic/);
  await expect(page.getByLabel("Indoor only")).toBeChecked();
});

test("today's indoor tennis openings are separate from tomorrow's published rates", async ({ page }) => {
  await page.route("**/api/berlin-times?sport=tennis", r => r.fulfill({ json: { checkedAt: +now, starts: ["17:00", "19:00"] } }));
  await page.goto("/?city=berlin&sport=tennis");
  await page.getByLabel("Find a time").click();
  const dialog = page.getByRole("dialog");
  const live = dialog.getByRole("region", { name: "Wittenau today" });
  await expect(live).toContainText("19:00 · €17 each");
  await expect(live).not.toContainText("17:00");
  await dialog.getByLabel(/Per player/).selectOption("15");
  await expect(live).toContainText("No listed openings with a verified rate");
  await expect(dialog.getByRole("button", { name: /Siemensstadt/ })).toContainText("€13 each");
  await dialog.getByRole("combobox", { name: "Day" }).selectOption("2027-01-05");
  await expect(live).toHaveCount(0);
  await expect(dialog.getByRole("link", { name: /Check SC Siemensstadt/ })).toHaveAttribute("href", /selectedDate=01%2F05%2F2027&view=DAY/);
});

test("paid tables never imply outdoor availability, even on stale or failed checks", async ({ page }) => {
  let state = "stale";
  await page.route("**/api/berlin-times?sport=ping-pong", route => {
    if (state === "failed") return route.fulfill({ status: 502 });
    return route.fulfill({ json: { checkedAt: +now - (state === "stale" ? 180000 : 0), starts: ["18:15"] } });
  });
  await page.goto("/?city=berlin&sport=ping-pong&times=1&spot=n4452242191");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Paid indoor tables, not outdoor map spots");
  for (const next of ["failed", "fresh"]) {
    await expect(dialog).toContainText("Can’t confirm current times");
    await expect(dialog).not.toContainText("18:15");
    state = next;
    const response = page.waitForResponse(r => r.url().includes("/api/berlin-times"));
    await dialog.getByRole("button", { name: "Refresh" }).click();
    expect((await response).status()).toBe(next === "failed" ? 502 : 200);
  }
  await expect(dialog.getByRole("link", { name: /18:15/ })).toHaveAttribute("href", /Info-12-tischtennis/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Table details" })).toContainText("Simplonstraße");
});
