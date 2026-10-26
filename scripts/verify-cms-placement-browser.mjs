import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const screenshots = fileURLToPath(
  new URL("../.preview/cms-placement/", import.meta.url),
);
await mkdir(screenshots, { recursive: true });
process.env.VITE_SUPABASE_URL = "https://cms-fixture.invalid";
process.env.VITE_SUPABASE_ANON_KEY = "local-browser-fixture";
const executablePath = [
  process.env.CHROME_PATH,
  chromium.executablePath(),
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
let server;
let browser;
try {
  server = await createServer({
    root,
    server: { host: "127.0.0.1", port: 0, ws: false },
    appType: "custom",
  });
  server.middlewares.use(async (request, response, next) => {
    if (!request.url?.startsWith("/__cms-placement.html")) return next();
    try {
      const html = await server.transformIndexHtml(
        "/__cms-placement.html",
        '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><div id="root"></div><script type="module" src="/scripts/cms-placement-preview.tsx"></script></body></html>',
      );
      response.setHeader("Content-Type", "text/html");
      response.end(html);
    } catch (error) {
      next(error);
    }
  });
  await server.listen();
  browser = await chromium.launch({ executablePath, headless: true });
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const width of process.env.CMS_VIEWPORTS
    ? process.env.CMS_VIEWPORTS.split(",").map(Number)
    : [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
      reducedMotion: "reduce",
    });
    await context.route("**/*", (route) =>
      route.request().url().startsWith(origin)
        ? route.continue()
        : route.abort(),
    );
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("dialog", (dialog) => dialog.accept());
    await page.goto(`${origin}/__cms-placement.html`);
    await page
      .getByRole("button")
      .filter({ hasText: "Saudi Arabia, beyond the expected." })
      .click();
    await page
      .getByRole("button", { name: "Manage tour cards", exact: true })
      .click();
    const filter = page.getByLabel("Filter packages by homepage section");
    await filter.waitFor();
    assert.equal(await filter.inputValue(), "saudi");
    await page
      .getByRole("button", { name: "Add package", exact: true })
      .click();
    let editor = page.locator("[data-package-editor]");
    await editor
      .getByPlaceholder("Package title", { exact: true })
      .fill("Manually created journey");
    await editor
      .getByPlaceholder("URL slug (e.g. dubai-4-days)")
      .fill("manual-journey");
    await editor
      .getByPlaceholder("Country", { exact: true })
      .fill("Saudi Arabia");
    await editor.getByPlaceholder("Destination", { exact: true }).fill("AlUla");
    await editor
      .getByLabel("Show in Saudi Arabia tours", { exact: true })
      .uncheck();
    await editor
      .getByLabel("Show in International holidays", { exact: true })
      .check();
    await editor
      .getByLabel("Card position in International holidays")
      .fill("1");
    await editor
      .getByPlaceholder("Image URLs — one per line (optional)")
      .fill("/src/assets/saudi.jpg");
    await editor
      .getByRole("button", { name: "Save draft", exact: true })
      .first()
      .click();
    await editor.waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() =>
        window.cmsFixture.tables.packages.some(
          (p) => p.slug === "manual-journey",
        ),
      ),
      false,
      "Saving a draft must not publish a new package",
    );
    await filter.selectOption("international");
    await page
      .getByRole("button", { name: "Refresh packages", exact: true })
      .click();
    await page
      .getByRole("button", {
        name: "Edit Manually created journey",
        exact: true,
      })
      .click();
    editor = page.locator("[data-package-editor]");
    assert.equal(
      await editor
        .getByLabel("Show in International holidays", { exact: true })
        .isChecked(),
      true,
    );
    assert.equal(
      await editor
        .getByLabel("Show in Saudi Arabia tours", { exact: true })
        .isChecked(),
      false,
    );
    await editor.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `${screenshots}/${width}-package-editor.png`,
    });
    await editor.getByRole("button", { name: "Publish", exact: true }).click();
    await editor.waitFor({ state: "detached" });
    const saved = await page.evaluate(() =>
      window.cmsFixture.tables.packages.find(
        (p) => p.slug === "manual-journey",
      ),
    );
    assert.equal(saved.published, true);
    assert.deepEqual(saved.homepage_placements, { international: 1 });
    await page
      .getByRole("button", { name: "Add package", exact: true })
      .click();
    editor = page.locator("[data-package-editor]");
    await editor
      .getByPlaceholder("Package title", { exact: true })
      .fill("Fourth photo card");
    await editor.getByRole("button", { name: "Publish", exact: true }).click();
    await editor.waitFor({ state: "detached" });
    await page
      .getByRole("button", { name: "Add package", exact: true })
      .click();
    editor = page.locator("[data-package-editor]");
    await editor
      .getByPlaceholder("Package title", { exact: true })
      .fill("Fifth photo card");
    await editor.getByRole("button", { name: "Publish", exact: true }).click();
    await page
      .getByText(/International holidays has space for 4 photo cards/)
      .waitFor();
    assert.equal(
      await page.evaluate(() =>
        window.cmsFixture.tables.packages.some(
          (p) => p.slug === "fifth-photo-card",
        ),
      ),
      false,
      "An overfilled board must fail before writing live data",
    );
    await editor
      .getByRole("button", { name: "Close package editor", exact: true })
      .click();

    await page
      .getByRole("button", {
        name: "Move Manually created journey later",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.waitForFunction(
      () =>
        window.cmsFixture.tables.packages.find(
          (p) => p.slug === "manual-journey",
        )?.homepage_placements.international === 2,
    );
    await page.evaluate(() => window.cmsFixture.navigate("/"));
    await page.locator("#international-packages").waitFor();
    const internationalLinks = await page
      .locator("#international-packages a[href='/tours/manual-journey']")
      .count();
    assert.ok(
      internationalLinks > 0,
      "Manually authored Saudi-country package must follow the selected International section",
    );
    assert.equal(
      await page
        .locator("#saudi-packages a[href='/tours/manual-journey']")
        .count(),
      0,
    );
    await page.evaluate(() => window.cmsFixture.navigate("/admin"));
    await page
      .getByRole("button", { name: "Tour packages", exact: true })
      .click();
    await page
      .getByRole("button", {
        name: "Edit Manually created journey",
        exact: true,
      })
      .click();
    editor = page.locator("[data-package-editor]");
    await editor
      .getByLabel("Show in International holidays", { exact: true })
      .uncheck();
    await editor.getByRole("button", { name: "Publish", exact: true }).click();
    await editor.waitFor({ state: "detached" });
    const catalogueOnly = await page.evaluate(() =>
      window.cmsFixture.tables.packages.find(
        (p) => p.slug === "manual-journey",
      ),
    );
    assert.deepEqual(
      catalogueOnly.homepage_placements,
      {},
      "Clearing every assignment must persist catalogue-only placement",
    );
    await page
      .getByRole("button", {
        name: "Edit Manually created journey",
        exact: true,
      })
      .click();
    await page
      .locator("[data-package-editor]")
      .getByRole("button", { name: "Hide from website", exact: true })
      .click();
    await page.locator("[data-package-editor]").waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(
        () =>
          window.cmsFixture.tables.packages.find(
            (p) => p.slug === "manual-journey",
          ).published,
      ),
      false,
    );
    const liveTitles = await page.evaluate(() =>
      window.cmsFixture.tables.packages.map((p) => p.title),
    );
    for (const title of liveTitles) {
      await page
        .getByRole("button", { name: `Delete ${title}`, exact: true })
        .click();
    }
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.waitForFunction(
      () => window.cmsFixture.tables.packages.length === 0,
    );
    await page
      .getByRole("button", { name: "Refresh packages", exact: true })
      .click();
    assert.equal(
      await page.evaluate(() => window.cmsFixture.tables.packages.length),
      0,
      "Deleting all packages must not restore defaults",
    );
    await page
      .getByRole("button", { name: "Add package", exact: true })
      .click();
    editor = page.locator("[data-package-editor]");
    await editor
      .getByPlaceholder("Package title", { exact: true })
      .fill("Fresh start package");
    await editor
      .getByPlaceholder("Country", { exact: true })
      .fill("Saudi Arabia");
    await editor.getByRole("button", { name: "Publish", exact: true }).click();
    await editor.waitFor({ state: "detached" });
    const fresh = await page.evaluate(
      () => window.cmsFixture.tables.packages[0],
    );
    assert.equal(
      fresh.slug,
      "fresh-start-package",
      "The website link should be generated from the package name",
    );
    assert.deepEqual(
      fresh.homepage_placements,
      {},
      "Fresh manual packages must not be placed using country or duration",
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      true,
      "CMS should fit the viewport",
    );
    assert.deepEqual(errors, []);
    console.log(
      `${width}px: section navigation, manual placement, drafts, publishing, order, capacity, deletion, fresh recreation and visibility passed`,
    );
    await context.close();
  }
} finally {
  await browser?.close();
  await server?.close();
}
