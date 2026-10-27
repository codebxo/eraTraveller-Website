import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const screenshots = ".preview/responsive";
await mkdir(screenshots, { recursive: true });
const html = await readFile("dist/index.html", "utf8");
const snapshot = JSON.parse(
  html.match(/<script id="page-data"[^>]*>(.*?)<\/script>/s)[1],
);
const packages = snapshot.queries.find((q) => q.queryKey[0] === "packages")
  .state.data;
const detail = packages.toSorted((a, b) => b.title.length - a.title.length)[0];
const routes = [
  "/",
  "/tours",
  `/tours/${detail.slug}`,
  "/destinations",
  "/about",
  "/gallery",
  "/reviews",
  "/ticketing",
  "/contact",
];
const widths = [320, 375, 390, 430, 600, 640, 768, 820, 1024, 1180, 1440];
const server = spawn(
  process.execPath,
  ["scripts/serve.mjs", "--port", "4192"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("error", reject);
});
const origin = "http://127.0.0.1:4192";
let browser;
const results = [];
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  for (const language of ["en", "ar"]) {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      hasTouch: true,
    });
    await context.addInitScript(
      (language) => localStorage.setItem("eraTraveller:language", language),
      language,
    );
    const page = await context.newPage();
    const touch = await context.newCDPSession(page);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const width of widths) {
      await page.setViewportSize({ width, height: width >= 1024 ? 768 : 900 });
      for (const route of routes) {
        await page.goto(origin + route, { waitUntil: "domcontentloaded" });
        await page.waitForFunction(
          () =>
            document.documentElement.dataset.scrollReady === "true" &&
            !document.documentElement.hasAttribute("data-language-pending"),
        );
        assert.equal(await page.locator("html").getAttribute("lang"), language);
        const layout = await page.evaluate(() => {
          const rails = [...document.querySelectorAll(".travel-rail")].map(
            (rail) => ({
              section: rail.closest("section").id,
              width: rail.clientWidth,
              scrollWidth: rail.scrollWidth,
              cards: [...rail.querySelectorAll("article")].map((card) => {
                const image = card.querySelector("img");
                const footer = card.querySelector(".mt-auto");
                const button = footer?.querySelector("a");
                const cardRect = card.getBoundingClientRect();
                const buttonRect = button?.getBoundingClientRect();
                return {
                  width: card.offsetWidth,
                  imageHeight: image?.clientHeight,
                  buttonFits:
                    !buttonRect ||
                    (buttonRect.left >= cardRect.left &&
                      buttonRect.right <= cardRect.right &&
                      buttonRect.bottom <= cardRect.bottom),
                  footerFits:
                    !footer || footer.scrollWidth <= footer.clientWidth + 1,
                };
              }),
            }),
          );
          const outside = [
            ...document.querySelectorAll(
              "main h1, main h2, main form, main input, main select, main textarea, footer input",
            ),
          ]
            .filter((node) => {
              if (node.closest(".travel-rail,.journey-board,.review-marquee"))
                return false;
              const rect = node.getBoundingClientRect();
              return (
                rect.width > 0 &&
                (rect.left < -2 || rect.right > innerWidth + 2)
              );
            })
            .map((node) => ({
              tag: node.tagName,
              label:
                node.getAttribute("aria-label") ||
                node.textContent.slice(0, 60),
              width: node.getBoundingClientRect().width,
            }));
          return {
            pageFits: document.documentElement.scrollWidth <= innerWidth + 2,
            rails,
            outside,
            clippedDestinationTitles: [
              ...document.querySelectorAll(".destination-panel h3"),
            ]
              .filter((node) => node.scrollWidth > node.clientWidth + 2)
              .map((node) => node.textContent),
          };
        });
        const label = `${language} ${width}px ${route}`;
        assert(layout.pageFits, `${label}: page must fit the viewport`);
        assert.deepEqual(
          layout.outside,
          [],
          `${label}: headings and form fields must fit`,
        );
        assert.deepEqual(
          layout.clippedDestinationTitles,
          [],
          `${label}: destination names must remain readable`,
        );
        for (const rail of layout.rails) {
          for (const card of rail.cards) {
            assert(
              card.width >= Math.min(width < 640 ? 256 : 200, rail.width),
              `${label} ${rail.section}: readable card width, got ${card.width}px`,
            );
            assert(
              card.imageHeight >= card.width * 0.7,
              `${label}: card photo must keep its proportions`,
            );
            assert(
              card.buttonFits && card.footerFits,
              `${label}: package prices and buttons must stay inside their card`,
            );
          }
          if (width < 1024 && rail.cards.length > 2)
            assert(
              rail.scrollWidth > rail.width + 20,
              `${label}: remaining cards are scrollable`,
            );
        }
        if (route === "/") {
          for (const rail of await page.locator(".travel-rail").all()) {
            if ((await rail.locator("article").count()) < 2) continue;
            if (
              !(await rail.evaluate(
                (el) => el.scrollWidth > el.clientWidth + 5,
              ))
            )
              continue;
            await rail.scrollIntoViewIfNeeded();
            const section = rail.locator("xpath=ancestor::section[1]");
            const initialScroll = await rail.evaluate((el) =>
              Math.abs(el.scrollLeft),
            );
            await section.locator(".rail-button").last().tap();
            await page.waitForFunction(
              (id) =>
                Math.abs(
                  document.querySelector(`#${id} .travel-rail`).scrollLeft,
                ) > 5,
              await section.getAttribute("id"),
            );
            await section.locator(".rail-button").first().tap();
            await page.waitForFunction(
              ({ id, initialScroll }) =>
                Math.abs(
                  Math.abs(
                    document.querySelector(`#${id} .travel-rail`).scrollLeft,
                  ) - initialScroll,
                ) < 3,
              { id: await section.getAttribute("id"), initialScroll },
            );
            if ([320, 375, 768, 1024].includes(width)) {
              await rail.scrollIntoViewIfNeeded();
              const photo = await rail
                .locator("article img")
                .first()
                .boundingBox();
              const x =
                language === "ar"
                  ? Math.max(20, photo.x + 10)
                  : Math.min(width - 20, photo.x + photo.width - 10);
              const y = Math.max(
                140,
                Math.min(700, photo.y + photo.height / 2),
              );
              const distance = Math.min(220, width * 0.65);
              await touch.send("Input.dispatchTouchEvent", {
                type: "touchStart",
                touchPoints: [{ x, y }],
              });
              for (let step = 1; step <= 10; step++) {
                await touch.send("Input.dispatchTouchEvent", {
                  type: "touchMove",
                  touchPoints: [
                    {
                      x:
                        x +
                        ((language === "ar" ? 1 : -1) * distance * step) / 10,
                      y,
                    },
                  ],
                });
              }
              await touch.send("Input.dispatchTouchEvent", {
                type: "touchEnd",
                touchPoints: [],
              });
              await page.waitForFunction(
                (id) =>
                  Math.abs(
                    document.querySelector(`#${id} .travel-rail`).scrollLeft,
                  ) > 10,
                await section.getAttribute("id"),
              );
            }
          }
          if ([320, 375, 768, 1024].includes(width)) {
            const card = page
              .locator("#international-packages .journey-polaroid")
              .first();
            await card.locator(".journey-front").tap();
            assert.equal(
              await card.getAttribute("data-flipped"),
              "true",
              `${label}: touch opens card details`,
            );
            await card.locator(".journey-close").tap();
            assert.equal(
              await card.getAttribute("data-flipped"),
              "false",
              `${label}: touch closes card details`,
            );
          }
          if ([375, 768, 1024, 1440].includes(width)) {
            await page
              .locator("#day-tours")
              .evaluate((el) =>
                el.scrollIntoView({ behavior: "instant", block: "start" }),
              );
            await page.screenshot({
              path: `${screenshots}/${language}-${width}-day-tours.png`,
            });
          }
          // Phone and tablet navigation must work with taps, without hover.
          if (width < 1120) {
            await page.evaluate(() =>
              scrollTo({ top: 0, behavior: "instant" }),
            );
            await page
              .getByRole("button", {
                name:
                  language === "ar"
                    ? "افتح قائمة التنقل"
                    : "Open navigation menu",
                exact: true,
              })
              .tap();
            const menu = page.getByRole("dialog");
            await menu.waitFor({ state: "visible" });
            const menuBounds = await menu.boundingBox();
            assert(menuBounds.width <= width + 1, `${label}: mobile menu fits`);
            await menu
              .getByRole("button", {
                name: language === "ar" ? "إغلاق" : "Close",
                exact: true,
              })
              .tap();
          }
        }
        if (route === "/gallery" && [320, 375, 768, 1024].includes(width)) {
          await page.locator(".gallery-tile").first().tap();
          const dialog = page.getByRole("dialog");
          await dialog.waitFor({ state: "visible" });
          const original = await dialog
            .locator(".gallery-lightbox-image")
            .getAttribute("src");
          await dialog
            .getByRole("button", {
              name: language === "ar" ? "الصورة التالية" : "Next photo",
              exact: true,
            })
            .tap();
          assert.notEqual(
            await dialog.locator(".gallery-lightbox-image").getAttribute("src"),
            original,
            `${label}: gallery advances on tap`,
          );
          const bounds = await dialog.boundingBox();
          assert(
            bounds.x >= -1 && bounds.x + bounds.width <= width + 1,
            `${label}: photo viewer fits`,
          );
          await page.screenshot({
            path: `${screenshots}/${language}-${width}-photo-viewer.png`,
          });
          await dialog
            .getByRole("button", {
              name: language === "ar" ? "إغلاق" : "Close",
              exact: true,
            })
            .tap();
        }
        if (
          ["/gallery", "/ticketing", "/contact"].includes(route) &&
          [375, 768, 1024].includes(width)
        ) {
          await page.screenshot({
            path: `${screenshots}/${language}-${width}-${route.slice(1)}.png`,
          });
        }
      }
      console.log(
        `${language} ${width}px: nine pages, readable cards, carousel controls, form layout and touch navigation passed`,
      );
      results.push({ language, width, pages: routes.length });
    }
    assert.deepEqual(errors, [], `${language}: no browser runtime errors`);
    await context.close();
  }
  await writeFile(
    `${screenshots}/results.json`,
    JSON.stringify(results, null, 2),
  );
  console.log(
    `Responsive checks passed: ${results.length * routes.length} page/viewport/language combinations.`,
  );
} finally {
  await browser?.close();
  server.kill();
}
