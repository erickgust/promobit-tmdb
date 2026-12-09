import { expect, test } from "@playwright/test";

const hydrationErrors: Array<string> = [];

test.beforeEach(({ page }) => {
  hydrationErrors.length = 0;
  page.on("console", (message) => hydrationErrors.push(message.text()));
  page.on("pageerror", (error) => hydrationErrors.push(error.message));
});

test.afterEach(() => {
  expect(hydrationErrors.filter((message) => /hydrat/i.test(message))).toEqual([]);
});

test("home renders genres and movies", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Início - TMDB");
  await expect.poll(() => page.locator("nav ul li label").count()).toBeGreaterThan(5);
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);
});

test("genre filter requests movies through server functions only", async ({ page }) => {
  const requestUrls: Array<string> = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.includes("_serverFn") || url.includes("api.themoviedb.org")) {
      requestUrls.push(url);
    }
  });

  await page.goto("/");

  const titles = page.locator("main article strong");
  await expect.poll(() => titles.count()).toBeGreaterThan(5);
  const initialTitles = await titles.allTextContents();

  await page.locator("nav ul li label", { hasText: "Animação" }).click();
  await page.locator("nav ul li label", { hasText: "Comédia" }).click();

  await expect.poll(() => titles.allTextContents()).not.toEqual(initialTitles);
  expect(requestUrls.length).toBeGreaterThan(0);
  for (const url of requestUrls) {
    expect(url).toContain("_serverFn");
  }
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(0);

  await page.locator("nav ul li label", { hasText: "Animação" }).click();
  await page.locator("nav ul li label", { hasText: "Comédia" }).click();

  await expect.poll(() => titles.allTextContents()).toEqual(initialTitles);
});

test("selecting every genre narrows the grid to movies in all of them", async ({ page }) => {
  await page.goto("/");

  const cards = page.locator("main article");
  await expect.poll(() => cards.count()).toBeGreaterThan(5);
  const fullPage = await cards.count();

  for (const label of await page.locator("nav ul li label").all()) {
    await label.click();
  }

  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await cards.count()).toBeLessThan(fullPage);
});

test("genres can be toggled with the keyboard", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  const animation = page.getByRole("checkbox", { name: "Animação", exact: true });
  await animation.focus();
  await page.keyboard.press("Space");
  await expect(animation).toBeChecked();

  await page.keyboard.press("Space");
  await expect(animation).not.toBeChecked();
});

test("a card opens the details page and the header link returns home", async ({ page }) => {
  await page.goto("/");

  await page.locator("main article a").first().click();

  await expect(page.locator("h2", { hasText: "Elenco" })).toBeVisible();
  const heading = page.locator("h1");
  await expect(heading).not.toBeEmpty();
  const title = await heading.innerText();
  expect(await page.locator("h2:has-text('Elenco') + div article").count()).toBeGreaterThanOrEqual(
    1,
  );
  await expect(page).toHaveTitle(`${title} - TMDB`);

  await page.locator("header a").first().click();

  await page.waitForURL("/");
  await expect(page).toHaveTitle("Início - TMDB");
});
