import { expect, test } from "@playwright/test";

test("Berlin links to real calendars without reporting empty live slots", async ({ page }) => {
  const recRequests: string[] = [];
  const mapRequests: string[] = [];
  page.on("request", (r) => {
    if (/\/api\/(directions|courts)\?/.test(r.url())) mapRequests.push(r.url());
    if (r.url().includes("api.rec.us")) recRequests.push(r.url());
  });
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.goto("/?city=berlin&sport=tennis");
  const sport = page.getByRole("combobox", { name: "Sport" });
  const list = page.getByRole("button", { name: "Switch to list view" });
  await expect(list).toBeVisible();
  await expect(page.getByText("18 venues · 80 courts")).toBeVisible();
  await sport.selectOption("padel");
  await expect(page.getByText("20 venues · 119 courts")).toBeVisible();
  await sport.selectOption("tennis");
  await expect(page.getByText("18 venues · 80 courts")).toBeVisible();
  expect(mapRequests).toEqual([]);
  await list.click();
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
  await page.route("https://cdn.playtomic.io/**", (route) => route.abort());
  await page.getByRole("button", { name: /Padel Berlin Ostkreuz/ }).click();
  const venue = page.getByRole("region", { name: "Padel Berlin Ostkreuz" });
  await expect(venue.getByText("1 indoor, 2 outdoor")).toBeVisible();
  await expect(venue.locator("img")).toHaveCount(0);
  await expect(venue.locator("figcaption")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Book on Playtomic ↗" })).toHaveAttribute(
    "href",
    "https://playtomic.com/clubs/padel-berlin-ostkreuz"
  );
  await expect(page.locator("body")).not.toContainText(/0 this week|Available Slots|Fully booked/);
  await expect(page).toHaveURL(/city=berlin&sport=padel/);
  await page.reload();
  await expect(sport).toHaveValue("padel");
  await expect(list).toBeVisible();
  expect(recRequests).toEqual([]);
  await page.route("**/api/courts?**", (route) => route.fulfill({ json: { courts: [] } }));
  await page.getByRole("combobox", { name: "City" }).selectOption("sf");
  await expect(sport).toHaveValue("tennis");
  await expect(sport.locator("option")).toHaveText(["Tennis", "Pickleball"]);
  await list.click();
  await page.getByRole("combobox", { name: "City" }).selectOption("berlin");
  await expect(list).toBeVisible();
  await expect(page.getByText("18 venues · 80 courts")).toBeVisible();
});

test("USC Classic separates court benefits from classes, wallet credit and bank refunds", async ({ page }) => {
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.route("https://cdn.playtomic.io/**", (route) => route.abort());
  await page.goto("/?city=berlin&sport=tennis");
  const classic = page.getByRole("checkbox", { name: "USC Classic" });
  await classic.check();
  await expect(page.getByText("1 venue · 2 courts")).toBeVisible();
  await expect(page).toHaveURL(/usc=classic/);
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await expect(page.getByRole("button", { name: /Sportcenter Wittenau/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /TCW Sports|Tennisfreunde/ })).toHaveCount(0);
  await page.getByRole("combobox", { name: "Sport" }).selectOption("padel");
  await expect(page.getByText("9 venues · 61 courts")).toBeVisible();
  await page.getByRole("checkbox", { name: "Indoor only" }).check();
  await expect(page.getByText("7 venues · 42 indoor courts")).toBeVisible();
  await page.getByRole("button", { name: /PDLX Berlin/ }).click();
  const offer = page.getByRole("region", { name: "Urban Sports Club Classic" });
  await expect(offer).toContainText("€9 wallet credit");
  await offer.getByText("Calculate my share").click();
  await offer.getByRole("button", { name: /Weekdays after 16/ }).click();
  await expect(offer).toContainText("Effective cost: €2.00");
  await expect(offer).toContainText("You still pay €11.00 now");
  await offer.getByLabel("You pay now (€)").fill("6,00");
  await expect(offer).toContainText("below the listed benefit");
  await offer.getByText("How to claim it").click();
  await expect(offer.getByRole("link", { name: /USC listing/ })).toHaveAttribute("href", "https://urbansportsclub.com/en/venues/pdlx-padelsports");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: /4PADEL Berlin/ }).click();
  await expect(offer).toContainText("8 visits/month");
  await offer.getByText("Calculate my share").click();
  await offer.getByLabel("You pay now (€)").fill("13,87");
  await expect(offer).toContainText("After the €8.50 bank refund: €5.37");
  await page.reload();
  await expect(classic).toBeChecked();
  await expect(page.getByText("9 venues · 61 courts")).toBeVisible();
  await expect(page).toHaveURL(/spot=berlin-4padel/);
  await expect(offer).toContainText("€8.50 bank refund");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page).not.toHaveURL(/spot=/);
  await classic.uncheck();
  await expect(page.getByText("20 venues · 119 courts")).toBeVisible();
  await expect(page).not.toHaveURL(/usc=/);
});

test("Clubhouse keeps booking visible, with seasonal rates separate from availability", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-30T12:00:00Z"));
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.goto("/?city=berlin&sport=tennis");
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await page.getByRole("button", { name: /Tennisfreunde Berlin-Mitte/ }).click();
  const panel = page.getByRole("region", { name: "Tennisfreunde Berlin-Mitte" });
  await expect(panel.getByText("3 indoor courts")).toBeVisible();
  await expect(panel.getByText("USC · Premium or Max only")).toBeVisible();
  await expect(panel.getByText("Entry code by email")).toBeVisible();
  await expect(panel.getByRole("link", { name: /Club photos/ })).toHaveAttribute("href", "https://tennisfreunde.berlin/#h-galerie");
  const book = panel.getByRole("link", { name: /Book on eBuSy/ });
  await expect(book).toBeInViewport({ ratio: 1 });
  await expect(book).toHaveAttribute("href", "https://tennisfreunde.ebusy.de/court-module/4");
  await panel.getByRole("button", { name: "View rates" }).click();
  const rates = page.getByRole("dialog", { name: "Winter guest rates" });
  await expect(rates.getByText("€33")).toHaveCount(2);
  await expect(rates.getByText("€40")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(rates).not.toBeVisible();
  await expect(book).toBeVisible();
  await expect(panel).not.toContainText(/Available Slots|Fully booked/);
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
});

test("shows California venues before live times and doesn’t mistake errors for full courts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/courts?**", (route) => route.fulfill({ json: {
    courts: [{ id: "park", name: "Test Park", address: "Market St", lat: 37.77, lng: -122.41,
      imageUrl: "/cover.svg", galleryUrls: ["/second.svg"],
      courts: [{ id: "test-court", availableSlots: [] }], totalSlotsToday: 0, totalSlotsWeek: 0,
      availabilityStatus: "full" }], fetchedAt: null, slotsPending: true,
  } }));
  await page.route("**/api/directions?**", (route) => route.fulfill({ json: { travelTimes: [] } }));
  await page.route(/\/(cover|second)\.svg$/, (route) => route.fulfill({
    contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" />',
  }));
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("https://api.rec.us/**", async (route) => {
    await held;
    await route.fulfill({ status: 503, body: "Unavailable" });
  });
  await page.goto("/?city=sf");
  await expect(page.getByText("1 venue · 1 court")).toBeVisible();
  await expect(page.locator(".city-line")).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await page.getByRole("button", { name: /Checking live times.*Test Park/ }).click();
  const panel = page.getByRole("region", { name: "Test Park" });
  await panel.getByRole("button", { name: /View photos/ }).click();
  const photo = page.getByRole("dialog").getByRole("img");
  await expect(photo).toHaveAttribute("src", "/cover.svg");
  await page.keyboard.press("ArrowRight");
  await expect(photo).toHaveAttribute("src", "/second.svg");
  await page.keyboard.press("Escape");
  await expect(panel).toContainText("Checking live times");
  release();
  await expect(panel).toContainText("Couldn’t load all times");
  await expect(panel.getByRole("link", { name: /Open calendar/ })).toBeInViewport();
  await expect(page.getByRole("button", { name: /Check times on rec.us.*Test Park/ })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/0 this week|Fully booked/);
});

test("venue captions follow the displayed image, not the gallery position", async ({ page }) => {
  const base = "https://prod-rec-tech-img-bucket-8656aa2.s3.us-west-1.amazonaws.com/location-81cd2b08-8ea6-40ee-8c89-aeba92506576/gallery/";
  const sign = `${base}smallGallery1.jpg`;
  const court = `${base}smallGallery2.jpg?1712168739711`;
  await page.route("**/api/courts?**", route => route.fulfill({ json: {
    courts: [{ id: "81cd2b08-8ea6-40ee-8c89-aeba92506576", name: "Alice Marble", address: "Greenwich Street", lat: 37.8, lng: -122.42,
      imageUrl: `${base}mainGallery.jpg`, galleryUrls: [sign, sign, court, `${court}0`],
      courts: [{ id: "one", availableSlots: [] }], totalSlotsToday: 0, totalSlotsWeek: 0, availabilityStatus: "full" }], slotsPending: false,
  } }));
  await page.route("**/api/directions?**", route => route.fulfill({ json: { travelTimes: [] } }));
  await page.route("https://api.rec.us/**", route => route.abort());
  await page.route(`${base}**`, route => route.request().url().endsWith("mainGallery.jpg") ? route.abort() : route.fulfill({
    contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" />',
  }));
  await page.goto("/?city=sf&sport=tennis");
  await page.getByRole("button", { name: "Switch to list view" }).click();
  await page.getByRole("button", { name: /Alice Marble/ }).first().click();
  const panel = page.getByRole("region", { name: "Alice Marble" });
  await expect(panel.locator("figcaption")).toContainText(/steps/i);
  await panel.getByRole("button", { name: /View photos/ }).click();
  const gallery = page.getByRole("dialog");
  await expect(gallery).toContainText(/steps/i);
  await expect(gallery).toContainText("1 of 3");
  await page.keyboard.press("ArrowRight");
  await expect(gallery.getByRole("img")).toHaveAttribute("src", court);
  await expect(gallery).toContainText(/net/i);
  await expect(gallery).toContainText("Reviewed Dec 2026");
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(gallery.getByRole("img")).toHaveAttribute("src", `${court}0`);
  await expect(gallery).not.toContainText(/Reviewed|steps|net/i);
  await page.keyboard.press("Escape");
  await expect(panel.locator("figcaption")).toContainText(/steps/i);
  await expect(panel.getByRole("link", { name: /Open calendar/ })).toBeInViewport();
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
