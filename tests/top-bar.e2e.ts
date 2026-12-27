import { expect, test } from "@playwright/test";

test("Berlin links to real calendars without reporting empty live slots", async ({ page }) => {
  const recRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("api.rec.us")) recRequests.push(r.url());
  });
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.goto("/?city=berlin&sport=tennis");
  const sport = page.getByRole("combobox", { name: "Sport" });
  await expect(page.getByRole("link", { name: /^Book / })).toHaveCount(16);
  await expect(page.getByText("16 venues · 67 courts")).toBeVisible();
  await expect(page.getByRole("link", { name: /Book Tennisfreunde/ })).toHaveAttribute(
    "href",
    "https://tennisfreunde.ebusy.de/court-module/4"
  );
  await sport.selectOption("padel");
  await expect(page.getByRole("link", { name: /^Book / })).toHaveCount(18);
  await expect(page.getByText("18 venues · 106 courts")).toBeVisible();
  await page.getByRole("checkbox", { name: "Indoor only" }).check();
  await expect(page.getByText("8 venues · 46 indoor courts")).toBeVisible();
  await expect(page.getByRole("link", { name: /Book BeachMitte/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Padel Berlin Ostkreuz/ }).click();
  await expect(page.getByRole("link", { name: "Book on Playtomic ↗" })).toHaveAttribute(
    "href",
    "https://playtomic.com/clubs/padel-berlin-ostkreuz"
  );
  await expect(page.locator("body")).not.toContainText(/0 this week|Available Slots|Fully booked/);
  await expect(page).toHaveURL(/city=berlin&sport=padel/);
  await page.reload();
  await expect(sport).toHaveValue("padel");
  expect(recRequests).toEqual([]);
  await page.route("**/api/courts?**", (route) => route.fulfill({ json: { courts: [] } }));
  await page.getByRole("combobox", { name: "City" }).selectOption("sf");
  await expect(sport).toHaveValue("tennis");
  await expect(sport.locator("option")).toHaveText(["Tennis", "Pickleball"]);
});

test("closes the menu when the page below the top bar is clicked", async ({ page }) => {
  await page.route("**/api/courts?**", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ courts: [], fetchedAt: null }),
    })
  );
  await page.goto("/");

  await page.getByRole("button", { name: "Menu" }).click();
  const docsLink = page.getByRole("link", { name: "Docs" });
  await expect(docsLink).toBeVisible();

  await page.mouse.click(100, 500);

  await expect(docsLink).toHaveCount(0);

  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await expect(docsLink).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Switch to map view" })).toBeVisible();

  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Docs" }).click();
  await expect(page).toHaveURL(/\/docs$/);
});
