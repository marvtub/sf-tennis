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

test("indoor tennis shows guest prices and links to the venue calendar", async ({ page }) => {
  await page.goto("/?city=berlin&sport=tennis");
  await page.getByLabel("Find a time").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Guest prices · not confirmed slots");
  const wit = dialog.getByRole("link", { name: /Check Sportcenter Wittenau/ });
  await expect(wit).toHaveAttribute("href", /Info-11-tennis/);
  await expect(dialog.getByRole("button", { name: /Sportcenter Wittenau/ })).toContainText("€17 each at 18:00");
  await dialog.getByLabel(/Per player/).selectOption("15");
  await expect(wit).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /Siemensstadt/ })).toContainText("€13 each");
  await dialog.getByRole("combobox", { name: "Day" }).selectOption("2027-01-05");
  await expect(dialog.getByRole("link", { name: /Check SC Siemensstadt/ })).toHaveAttribute("href", /selectedDate=01%2F05%2F2027&view=DAY/);
});

test("paid table prices and the club calendar stay separate from outdoor pins", async ({ page }) => {
  const calendars: string[] = [];
  page.on("request", req => { if (/berlin-times\?|buchungscloud\.de/.test(req.url())) calendars.push(req.url()); });
  await page.goto("/?city=berlin&sport=ping-pong&times=1&spot=n4452242191");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("paid indoor tables, not outdoor map spots");
  await expect(dialog).toContainText("€7–8 each for two");
  await expect(dialog.getByRole("link", { name: /Check table times/ })).toHaveAttribute("href", /Info-12-tischtennis/);
  expect(calendars).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Table details" })).toContainText("Simplonstraße");
});
