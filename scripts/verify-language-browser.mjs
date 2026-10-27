import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createServer } from "vite";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:4190";
const screenshots = ".preview/language";
await mkdir(screenshots, { recursive: true });
const html = await readFile("dist/index.html", "utf8");
const data = JSON.parse(
  html.match(/<script id="page-data"[^>]*>(.*?)<\/script>/s)[1],
);
const firstTour = data.queries.find((query) => query.queryKey[0] === "packages")
  .state.data[0];
const reviewerNames =
  data.queries
    .find((query) => query.queryKey[0] === "reviews")
    ?.state.data.map((review) => review.name) ?? [];
const server = spawn(
  process.execPath,
  ["scripts/serve.mjs", "--port", "4190"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("error", reject);
});
let browser;
let cmsServer;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Switch to Arabic", exact: true })
    .click();
  await page.waitForFunction(
    () =>
      document.documentElement.lang === "ar" &&
      document.documentElement.dir === "rtl",
  );
  assert.match(await page.locator("h1").innerText(), /رحلات/);
  await page.screenshot({ path: `${screenshots}/arabic-home-initial.png` });
  assert.equal(
    await page.evaluate(() => localStorage.getItem("eraTraveller:language")),
    "ar",
  );
  const untranslated = [];
  for (const route of [
    "/",
    "/tours",
    `/tours/${firstTour.slug}`,
    "/destinations",
    "/about",
    "/gallery",
    "/reviews",
    "/ticketing",
    "/contact",
  ]) {
    await page.goto(origin + route, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () =>
        document.documentElement.dataset.scrollReady === "true" &&
        !document.documentElement.hasAttribute("data-language-pending"),
    );
    assert.equal(await page.locator("html").getAttribute("dir"), "rtl", route);
    await page.waitForFunction(() => {
      const heading = document.querySelector("h1");
      return (
        heading &&
        (!heading.classList.contains("motion-heading") ||
          heading.classList.contains("is-visible"))
      );
    });
    await page.waitForFunction(() =>
      /[\u0600-\u06ff]/.test(document.querySelector("h1")?.innerText ?? ""),
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 2,
      ),
      `${route}: no horizontal overflow`,
    );
    const text = await page.locator("main").evaluate((main) => {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const values = [];
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement?.closest("script,style,svg")) continue;
        const value = node.textContent.replace(/\s+/g, " ").trim();
        if (
          /[A-Za-z]{4}/.test(value) &&
          !/[\u0600-\u06ff]/.test(value) &&
          !/eraTraveller|sales@|SAR|RUH|CCJ/.test(value)
        )
          values.push(value);
      }
      return values;
    });
    untranslated.push(
      ...text
        .filter((value) => !reviewerNames.includes(value))
        .map((text) => ({ route, text })),
    );
  }
  assert.deepEqual(
    untranslated,
    [],
    "Existing website content has Arabic wording",
  );
  await page.getByLabel("الاسم", { exact: true }).fill("Example traveller");
  await page
    .getByRole("button", { name: "التبديل إلى الإنجليزية", exact: true })
    .click();
  assert.equal(
    await page.getByLabel("Name", { exact: true }).inputValue(),
    "Example traveller",
    "Switching language must preserve form input",
  );
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Switch to Arabic", exact: true })
    .waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  await page
    .getByRole("button", { name: "Switch to Arabic", exact: true })
    .click();
  await page.goto(origin + "/tours", { waitUntil: "domcontentloaded" });
  const destinationFilter = page.getByRole("combobox", {
    name: "الوجهة",
    exact: true,
  });
  await destinationFilter.selectOption("Dubai");
  assert.equal(await destinationFilter.inputValue(), "Dubai");
  await page.waitForFunction(
    () => document.querySelectorAll("article").length > 0,
  );
  assert(
    (await page.locator("article").allTextContents()).every((text) =>
      /دبي/.test(text),
    ),
    "Translated destination options retain their original filter values",
  );
  await destinationFilter.selectOption("");
  const styleFilter = page.getByRole("combobox", {
    name: "أسلوب الرحلة",
    exact: true,
  });
  await styleFilter.selectOption("Family");
  await page.waitForFunction(
    () => document.querySelectorAll("article").length > 0,
  );
  assert.equal(await styleFilter.inputValue(), "Family");
  await styleFilter.selectOption("");
  const search = page.getByPlaceholder("مكان، إحساس، مغامرة…");
  await search.fill("دبي");
  await page.waitForFunction(() =>
    [...document.querySelectorAll("article")].some((article) =>
      /دبي/.test(article.textContent),
    ),
  );
  assert(
    (await page.locator("article").count()) > 0,
    "Arabic destination search must find packages",
  );
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    /رحلات/.test(document.querySelector("h1")?.innerText ?? ""),
  );
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 1120, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 2,
      ),
      `${width}: Arabic layout fits`,
    );
    if (width === 390) {
      await page
        .getByRole("button", { name: "افتح قائمة التنقل", exact: true })
        .click();
      const menu = page.getByRole("dialog");
      await menu.waitFor();
      assert(
        await menu
          .getByRole("link", { name: "الرئيسية", exact: true })
          .isVisible(),
      );
      await page.waitForFunction(
        () =>
          Math.abs(
            document.querySelector('[role="dialog"]').getBoundingClientRect()
              .left,
          ) < 2,
      );
      await page.screenshot({ path: `${screenshots}/arabic-mobile-menu.png` });
      await menu.getByRole("button", { name: "إغلاق", exact: true }).click();
    }
    await page.screenshot({ path: `${screenshots}/arabic-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  const rail = page.locator(".travel-rail").first();
  await rail.evaluate((element) =>
    element.scrollIntoView({ behavior: "instant", block: "center" }),
  );
  const next = page.locator("button[aria-label^='التالي:']").first();
  if (!(await next.isDisabled())) {
    await next.click();
    await page.waitForFunction(
      () => Math.abs(document.querySelector(".travel-rail").scrollLeft) > 5,
    );
  }
  assert.deepEqual(
    errors,
    [],
    "Public locale changes must not cause runtime errors",
  );
  await context.close();

  const startup = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  startup.on("pageerror", (error) => errors.push(error.message));
  await startup.addInitScript(() => {
    localStorage.setItem("eraTraveller:language", "ar");
    window.localeStartupFlashes = [];
    const inspect = () => {
      const root = document.getElementById("root");
      const intro = document.querySelector("dialog.brand-intro[open]");
      const covered =
        document.documentElement.hasAttribute("data-intro-pending") ||
        document.documentElement.hasAttribute("data-language-pending") ||
        intro;
      if (
        root &&
        !covered &&
        getComputedStyle(root).visibility !== "hidden" &&
        document.querySelector("h1")?.textContent.includes("Journeys worth")
      ) {
        window.localeStartupFlashes.push(
          "English page exposed before Arabic content",
        );
      }
      if (intro && /Your next journey/.test(intro.textContent)) {
        window.localeStartupFlashes.push(
          "English intro exposed with Arabic preference",
        );
      }
      requestAnimationFrame(inspect);
    };
    requestAnimationFrame(inspect);
  });
  for (let load = 0; load < 2; load++) {
    if (load) await startup.reload({ waitUntil: "domcontentloaded" });
    else await startup.goto(origin, { waitUntil: "domcontentloaded" });
    const intro = startup.locator("dialog.brand-intro[open]");
    await intro.waitFor({ state: "visible" });
    assert.match(await intro.textContent(), /رحلتك القادمة تبدأ هنا/);
    await intro.waitFor({ state: "detached", timeout: 26000 });
    await startup.waitForFunction(() => {
      const video = document.querySelector("#home video");
      return (
        video &&
        video.readyState >= 2 &&
        !video.paused &&
        /رحلات/.test(document.querySelector("h1")?.innerText ?? "")
      );
    });
    assert.equal(await startup.locator("html").getAttribute("dir"), "rtl");
    assert.deepEqual(
      await startup.evaluate(() => window.localeStartupFlashes),
      [],
    );
  }
  await startup.screenshot({ path: `${screenshots}/arabic-video-home.png` });
  const reviewLoop = startup.locator(".review-marquee[data-loop='true']");
  if (await reviewLoop.count()) {
    await reviewLoop.scrollIntoViewIfNeeded();
    await startup.waitForFunction(() => {
      const rail = document.querySelector(".review-marquee");
      return (
        rail &&
        Number(getComputedStyle(rail.closest(".reveal")).opacity) >= 0.99
      );
    });
    await reviewLoop.evaluate(async (element) => {
      const track = element.querySelector(".review-marquee-track");
      const animation = track.getAnimations()[0];
      animation.pause();
      animation.currentTime =
        Number(animation.effect.getTiming().duration) * 0.7;
      await new Promise(requestAnimationFrame);
      const bounds = element.getBoundingClientRect();
      const visibleCards = [...track.querySelectorAll(".review-card")].filter(
        (card) => {
          const rect = card.getBoundingClientRect();
          return rect.right > bounds.left && rect.left < bounds.right;
        },
      );
      if (
        visibleCards.length < 2 ||
        new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 <= 0
      ) {
        throw new Error(
          "RTL review loop must move right and keep cards visible",
        );
      }
    });
    await startup.screenshot({ path: `${screenshots}/arabic-reviews.png` });
  }
  await startup.close();

  // In-memory CMS fixture: draft and publish checks never write to the real database.
  process.env.VITE_SUPABASE_URL = "https://cms-fixture.invalid";
  process.env.VITE_SUPABASE_ANON_KEY = "local-browser-fixture";
  cmsServer = await createServer({
    server: { host: "127.0.0.1", port: 0, ws: false },
    appType: "custom",
  });
  cmsServer.middlewares.use(async (request, response, next) => {
    if (!request.url?.startsWith("/__language-cms.html")) return next();
    try {
      const html = await cmsServer.transformIndexHtml(
        "/__language-cms.html",
        '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><div id="root"></div><script type="module" src="/scripts/cms-placement-preview.tsx"></script></body></html>',
      );
      response.setHeader("Content-Type", "text/html");
      response.end(html);
    } catch (error) {
      next(error);
    }
  });
  await cmsServer.listen();
  const cmsOrigin = `http://127.0.0.1:${cmsServer.httpServer.address().port}`;
  const cms = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  await cms.route("**/*", (route) =>
    route.request().url().startsWith(cmsOrigin)
      ? route.continue()
      : route.abort(),
  );
  await cms.addInitScript(() =>
    localStorage.setItem("eraTraveller:language", "ar"),
  );
  cms.on("pageerror", (error) => errors.push(error.message));
  await cms.goto(`${cmsOrigin}/__language-cms.html`, {
    waitUntil: "domcontentloaded",
  });
  await cms
    .getByRole("button", { name: "Arabic content", exact: true })
    .click();
  assert.equal(
    await cms.locator("html").getAttribute("dir"),
    "ltr",
    "CMS controls remain English",
  );
  await cms
    .getByPlaceholder("Find English or Arabic text")
    .fill("Journeys worth remembering");
  const input = cms.locator("textarea[lang='ar']");
  await input.waitFor();
  assert.match(await input.inputValue(), /رحلات/);
  await input.fill("");
  assert.equal(
    await input.inputValue(),
    "",
    "Blank Arabic is an explicit English fallback",
  );
  await cms
    .getByRole("button", {
      name: "Reset Arabic for Journeys worth remembering",
      exact: true,
    })
    .click();
  assert.match(
    await input.inputValue(),
    /رحلات/,
    "Reset restores starter Arabic wording",
  );
  await input.fill("رحلتك تبدأ معنا");
  await cms.getByRole("button", { name: "Save draft", exact: true }).click();
  await cms.waitForFunction(
    () =>
      window.cmsFixture.tables.site_content.find((row) => row.id === "draft")
        .body.translations.ar["Journeys worth remembering"] ===
      "رحلتك تبدأ معنا",
  );
  assert.equal(
    await cms.evaluate(
      () =>
        window.cmsFixture.tables.site_content.find(
          (row) => row.id === "published",
        ).body.translations.ar["Journeys worth remembering"],
    ),
    undefined,
  );
  await cms.getByRole("button", { name: "Refresh", exact: true }).click();
  await cms
    .getByPlaceholder("Find English or Arabic text")
    .fill("Journeys worth remembering");
  assert.equal(
    await cms.locator("textarea[lang='ar']").inputValue(),
    "رحلتك تبدأ معنا",
  );
  await cms.getByRole("button", { name: "Publish", exact: true }).click();
  await cms.waitForFunction(
    () =>
      window.cmsFixture.tables.site_content.find(
        (row) => row.id === "published",
      ).body.translations.ar["Journeys worth remembering"] ===
      "رحلتك تبدأ معنا",
  );
  await cms.screenshot({ path: `${screenshots}/cms-arabic-editor.png` });
  await cms.evaluate(() => {
    window.cmsFixture.tables.cms_collection_drafts.push({
      collection: "packages",
      body: [
        {
          id: "new-draft-package",
          title: "A newly drafted trip",
          overview: "New content awaiting an Arabic translation.",
        },
      ],
    });
  });
  await cms.getByRole("button", { name: "Refresh", exact: true }).click();
  await cms
    .getByRole("combobox", { name: "Website area", exact: true })
    .selectOption("packages");
  await cms
    .getByPlaceholder("Find English or Arabic text")
    .fill("A newly drafted trip");
  assert.equal(
    await cms.locator("textarea[lang='ar']").inputValue(),
    "",
    "New saved package drafts can be translated before publication",
  );
  await cms.evaluate(() => window.cmsFixture.navigate("/"));
  await cms.waitForFunction(() =>
    document.querySelector("h1")?.textContent.includes("رحلتك تبدأ معنا"),
  );
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      englishArabicSwitch: true,
      rtlPages: 9,
      persistence: true,
      formStatePreserved: true,
      arabicSearch: true,
      arabicFilters: true,
      mobileMenu: true,
      rtlRail: true,
      cmsDraftAndPublish: true,
      publishedTranslationDisplayed: true,
      savedDraftContentDiscovery: true,
      arabicStartupAndReload: true,
      untranslatedText: untranslated,
    }),
  );
} finally {
  await browser?.close();
  await cmsServer?.close();
  server.kill();
}
