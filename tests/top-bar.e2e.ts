import { expect, test } from "@playwright/test";

test("Berlin links to real calendars without reporting empty live slots", async ({ page }) => {
  const recRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("api.rec.us")) recRequests.push(r.url());
  });
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.goto("/?city=berlin&sport=tennis");
  const sport = page.getByRole("combobox", { name: "Sport" });
  await expect(page.getByRole("link", { name: /^Book / })).toHaveCount(18);
  await expect(page.getByText("18 venues · 80 courts")).toBeVisible();
  await expect(page.getByRole("link", { name: /Book Tennisfreunde/ })).toHaveAttribute(
    "href",
    "https://tennisfreunde.ebusy.de/court-module/4"
  );
  await sport.selectOption("padel");
  await expect(page.getByRole("link", { name: /^Book / })).toHaveCount(20);
  await expect(page.getByText("20 venues · 119 courts")).toBeVisible();
  await expect(page.getByRole("link", { name: /PadelCity.*app required/ })).toHaveAttribute("href", "https://padelcity.de/berlin/");
  await page.getByRole("checkbox", { name: "Indoor only" }).check();
  await expect(page.getByText("9 venues · 52 indoor courts")).toBeVisible();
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

test("Locate distinguishes a distant device, a timeout and denied permission", async ({ page }) => {
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.addInitScript(() => {
    let tries = 0;
    Object.defineProperty(navigator, "permissions", { value: undefined });
    Object.defineProperty(navigator, "geolocation", { value: {
      getCurrentPosition(success: PositionCallback, error: PositionErrorCallback) {
        if (++tries === 1) success({ coords: { latitude: 37.77, longitude: -122.41 } } as GeolocationPosition);
        else error({ code: tries === 2 ? 3 : 1 } as GeolocationPositionError);
      },
    } });
  });
  await page.goto("/?city=berlin&sport=padel");
  const indoor = page.getByRole("checkbox", { name: "Indoor only" });
  await indoor.check();
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByRole("button", { name: "Switch to SF" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Berlin" }).click();
  await expect(indoor).toBeChecked();
  await page.getByRole("button", { name: "My location" }).click();
  await expect(page.getByText(/Showing your last position/)).toBeVisible();
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByText(/Allow location in site settings/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch to SF" })).toHaveCount(0);
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await expect(page.getByText("9 venues · 52 indoor courts")).toBeVisible();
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
