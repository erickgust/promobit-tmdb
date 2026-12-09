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

test("/550 is rendered on the server and shows the movie details", async ({ page, request }) => {
  const html = await (await request.get("/550")).text();
  expect(html).toMatch(/<title>Clube da Luta - TMDB<\/title>/);

  await page.goto("/550");

  await expect(page.locator("h1")).toHaveText("Clube da Luta");
  await expect(page.locator("h2", { hasText: "Elenco" })).toBeVisible();
  await expect(page.getByText("Avaliação dos usuários")).toBeVisible();
  await expect(page.locator("h2", { hasText: "Recomendações" })).toBeVisible();
  await expect(page.locator("main header strong", { hasText: "David Fincher" })).toBeVisible();
  await expect(page.locator("main header p", { hasText: "Diretor" })).toBeVisible();
  await expect(page.locator('iframe[src^="https://www.youtube.com/embed/"]')).toHaveCount(1);
});

test("a recommendation link opens that movie", async ({ page }) => {
  await page.goto("/550");

  const recommendation = page
    .locator("section:has(h2:has-text('Recomendações')) article a")
    .first();
  const title = await recommendation.locator("strong").innerText();
  await recommendation.click();

  await expect(page.locator("h1")).toHaveText(title);
});

for (const path of ["/abc", "/999999999"]) {
  test(`${path} answers 404 with the error screen`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(404);
    await expect(page.getByText("Ocorreu um erro!")).toBeVisible();
    await expect(page.getByRole("button", { name: "Tentar novamente" })).toHaveCount(0);
    await expect(page).toHaveTitle("Início - TMDB");
  });
}

test("an unknown nested route shows the error screen", async ({ page }) => {
  await page.goto("/foo/bar");

  await expect(page.getByText("Ocorreu um erro!")).toBeVisible();
});

test("successful pages are cacheable on the cdn and failures are not", async ({ request }) => {
  test.skip(
    !!process.env.BASE_URL,
    "a deployed CDN may not pass its own cache header through to clients",
  );

  const movie = await request.get("/550");
  expect(movie.headers()["netlify-cdn-cache-control"]).toBe(
    "public, durable, max-age=86400, stale-while-revalidate=86400",
  );

  const home = await request.get("/");
  expect(home.headers()["netlify-cdn-cache-control"]).toBe(
    "public, durable, max-age=3600, stale-while-revalidate=3600",
  );

  const missing = await request.get("/abc");
  expect(missing.status()).toBe(404);
  expect(missing.headers()["netlify-cdn-cache-control"]).toBeUndefined();
});

test("/550 defers the trailer and recommendation posters", async ({ page }) => {
  await page.goto("/550");

  const trailer = page.locator('iframe[src^="https://www.youtube.com/embed/"]');
  await expect(trailer).toHaveAttribute("loading", "lazy");
  await expect(trailer).toHaveAttribute("title", "Trailer de Clube da Luta");

  const poster = page.locator("section:has(h2:has-text('Recomendações')) article img").first();
  await expect(poster).toHaveAttribute("loading", "lazy");
  await expect(poster).toHaveAttribute("srcset", / 342w/);
});

test("a movie that failed to load can be retried", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("main article").count()).toBeGreaterThan(5);

  await page.route(
    (url) => url.pathname.includes("_serverFn"),
    (route) => route.fulfill({ status: 500, body: "" }),
  );
  await page.locator("main article a").first().click();

  const retry = page.getByRole("button", { name: "Tentar novamente" });
  await expect(retry).toBeVisible();

  await page.unrouteAll();
  await retry.click();

  await expect(page.locator("h2", { hasText: "Elenco" })).toBeVisible();
});
