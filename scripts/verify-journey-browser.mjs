import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createServer } from "vite";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const screenshots = path.join(root, ".preview", "motion");
await mkdir(screenshots, { recursive: true });
const executablePath = [
  process.env["CHROME_PATH"],
  chromium.executablePath(),
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
].find((candidate) => candidate && existsSync(candidate));
if (!executablePath)
  throw new Error(
    "No browser found. Run npx playwright install chromium, or set CHROME_PATH.",
  );

async function checkScrollSection(page, id, label) {
  const section = page.locator(`#${id}`);
  assert.equal(await section.locator("[data-journey-card]").count(), 4);
  const top = await section.evaluate(
    (node) => node.getBoundingClientRect().top + scrollY,
  );
  const samples = [];
  for (const [index, offset] of [-120, 220, 570, 220].entries()) {
    await page.evaluate(
      (y) => scrollTo({ top: y, behavior: "instant" }),
      top + offset,
    );
    await page
      .waitForFunction(
        (id) => {
          const node = document.getElementById(id);
          const rect = node.getBoundingClientRect();
          const expected = Math.max(
            0,
            Math.min(
              1,
              (innerHeight * 0.25 - rect.top) /
                Math.max(innerHeight * 0.65, rect.height - innerHeight * 0.6),
            ),
          );
          return (
            Math.abs(Number(node.dataset.journeyProgress) - expected) < 0.001 &&
            document.querySelector("[data-global-journey-flight]")?.dataset
              .active === "true"
          );
        },
        id,
        { timeout: 12000 },
      )
      .catch(async (error) => {
        console.error(
          JSON.stringify(
            await section.evaluate((node) => {
              const rect = node.getBoundingClientRect();
              return {
                id: node.id,
                active: node.dataset.motionActive,
                progress: node.dataset.journeyProgress,
                top: rect.top,
                height: rect.height,
                viewport: innerHeight,
                expected: Math.max(
                  0,
                  Math.min(
                    1,
                    (innerHeight * 0.25 - rect.top) /
                      Math.max(
                        innerHeight * 0.65,
                        rect.height - innerHeight * 0.6,
                      ),
                  ),
                ),
                header: document
                  .querySelector(".travel-navbar")
                  .getBoundingClientRect().height,
              };
            }),
          ),
        );
        await page.screenshot({
          path: path.join(screenshots, `${label}-failure.png`),
        });
        throw error;
      });
    await page.waitForFunction(
      () =>
        Number(
          getComputedStyle(
            document.querySelector("[data-global-journey-flight]"),
          ).opacity,
        ) > 0.9,
    );
    if (index === 0) {
      await page.waitForFunction((id) => {
        const heading = document.querySelector(`#${id} .motion-heading`);
        const words = [...heading.querySelectorAll(".motion-word > span")];
        return (
          heading.classList.contains("is-visible") &&
          words.every((word) => Number(getComputedStyle(word).opacity) > 0.99)
        );
      }, id);
      await page.waitForFunction(
        (id) =>
          Number(
            getComputedStyle(document.querySelector(`#${id} .journey-intro`))
              .opacity,
          ) > 0.99,
        id,
      );
    }
    const sample = await section.evaluate((node) => {
      const overlay = document.querySelector("[data-global-journey-flight]");
      const plane = overlay.querySelector("[data-global-journey-plane]");
      const card = node.querySelector(".journey-card-motion");
      const shell = node.querySelector("[data-journey-card]");
      const curve = overlay.querySelector("[data-global-journey-route]");
      const dots = overlay.querySelector("[data-global-journey-dots]");
      const firstRect = document
        .querySelector("#international-packages")
        .getBoundingClientRect();
      const lastRect = document
        .querySelector("#kerala-packages")
        .getBoundingClientRect();
      const progress = Number(node.dataset.journeyProgress);
      const routeProgress = Number(overlay.dataset.progress);
      const point = curve.getPointAtLength(
        curve.getTotalLength() * routeProgress,
      );
      const dotsLength = dots.getTotalLength();
      const dotsEnd = dots.getPointAtLength(dotsLength);
      const routeOffsetY = Number(
        overlay
          .querySelector("[data-global-flight-geometry]")
          .getAttribute("transform")
          .match(/translate\(0 ([^)]+)\)/)?.[1],
      );
      const planeBounds = plane.getBoundingClientRect();
      return {
        progress,
        routeProgress,
        visible:
          overlay.dataset.active === "true" &&
          getComputedStyle(overlay).visibility === "visible" &&
          Number(getComputedStyle(overlay).opacity) > 0.9,
        x: parseFloat(plane.style.getPropertyValue("--plane-x")),
        y: parseFloat(plane.style.getPropertyValue("--plane-y")),
        angle: parseFloat(plane.style.getPropertyValue("--plane-angle")),
        expectedX: point.x,
        expectedY: point.y + routeOffsetY,
        planeWithinSections:
          planeBounds.left >= 0 &&
          planeBounds.right <= innerWidth &&
          planeBounds.top >= Math.min(firstRect.top, lastRect.top) - 2 &&
          planeBounds.bottom <= Math.max(firstRect.bottom, lastRect.bottom) + 2,
        detailedPlane: plane.querySelectorAll("path").length >= 5,
        turn: parseFloat(shell.style.getPropertyValue("--card-turn")),
        cardTransform: getComputedStyle(card).transform,
        trail: dotsLength > 0,
        trailEndsAtPlane:
          dotsLength > 0 &&
          Math.hypot(dotsEnd.x - point.x, dotsEnd.y - point.y) < 1,
        trailIsDotted: getComputedStyle(dots).strokeDasharray !== "none",
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1,
      };
    });
    assert.ok(
      Math.abs(sample.x - sample.expectedX) < 1 &&
        Math.abs(sample.y - sample.expectedY) < 1,
      "The single airplane must follow its continuous SVG route on every viewport",
    );
    assert.equal(
      sample.visible,
      true,
      "The continuous airplane and route should be visible while either section is in view",
    );
    assert.equal(sample.trail, true, "The dotted flight trail should be drawn");
    assert.equal(
      sample.trailEndsAtPlane,
      true,
      "The dotted trail must stop at the airplane, with no route ahead",
    );
    assert.equal(sample.trailIsDotted, true, "The flight trail must be dotted");
    assert.equal(
      sample.planeWithinSections,
      true,
      "Detailed airplane must remain inside the two journey sections throughout the flight",
    );
    assert.equal(
      sample.detailedPlane,
      true,
      "Airplane should show fuselage and wing detail",
    );
    assert.equal(
      sample.overflow,
      false,
      "Rotated cards must not cause horizontal page scrolling",
    );
    samples.push(sample);
    if (index < 3)
      await page.screenshot({
        path: path.join(screenshots, `${label}-${index}.png`),
      });
  }
  assert.notEqual(samples[0].x, samples[2].x, "Airplane must move on scroll");
  assert.ok(
    Math.abs(Math.abs(samples[1].angle - samples[3].angle) - 180) < 1,
    "Airplane nose must face with downward scroll and reverse to face upward when scrolling back",
  );
  assert.notEqual(
    samples[0].cardTransform,
    samples[2].cardTransform,
    "Cards must animate on scroll",
  );
  assert.ok(
    Math.abs(samples[1].x - samples[3].x) < 1,
    "Reverse scrolling must restore the plane position",
  );
  assert.ok(
    Math.abs(samples[1].turn - samples[3].turn) < 0.01,
    "Reverse scrolling must restore card rotation",
  );
  for (const image of await section.locator(".journey-photo img").all())
    await image.evaluate(async (node) => {
      node.scrollIntoView({ block: "center", behavior: "instant" });
      await node.decode();
    });
  return samples;
}

async function checkFlip(page, id, region, mobile, label) {
  const section = page.locator(`#${id}`);
  await section
    .getByRole("button", { name: `Pause ${region} card motion` })
    .click();
  assert.equal(await section.getAttribute("data-card-motion-paused"), "true");
  assert.equal(
    await section
      .locator(".journey-card-float")
      .first()
      .evaluate((node) => getComputedStyle(node).animationPlayState),
    "paused",
  );
  const card = section.locator(".journey-polaroid").first();
  await card.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  if (mobile) await card.locator(".journey-front").tap();
  else await card.hover();
  await page.waitForFunction((id) => {
    const card = document.querySelector(`#${id} .journey-polaroid`);
    return (
      card.dataset.flipped === "true" &&
      new DOMMatrixReadOnly(
        getComputedStyle(card.querySelector(".journey-flip-inner")).transform,
      ).m11 < -0.99
    );
  }, id);
  assert.equal(
    await card.locator(".journey-back").getAttribute("aria-hidden"),
    "false",
  );
  assert.equal(
    await card.locator(".journey-front").getAttribute("aria-hidden"),
    "true",
  );
  await page.screenshot({
    path: path.join(screenshots, `${label}-flipped.png`),
  });
  await card.getByRole("button", { name: /^Back to photo/ }).click();
  assert.equal(await card.getAttribute("data-flipped"), "false");
  await page.mouse.move(0, 0);
  await card.locator(".journey-front").focus();
  await page.keyboard.press("Enter");
  await card.locator(".journey-close").waitFor({ state: "visible" });
  assert.equal(await card.getAttribute("data-flipped"), "true");
  await page.keyboard.press("Escape");
  assert.equal(await card.getAttribute("data-flipped"), "false");
  await page.waitForFunction(
    (id) =>
      document.querySelector(`#${id} .journey-front`) ===
      document.activeElement,
    id,
  );
  assert.equal(
    await card
      .locator(".journey-front")
      .evaluate((node) => node === document.activeElement),
    true,
  );
  return { hoverOrTap: "passed", keyboardAndEscape: "passed", pause: "passed" };
}

async function checkSiteInteractions(page, viewport) {
  const gallery = page.locator("#gallery");
  await gallery.evaluate((node) =>
    node.scrollIntoView({ block: "start", behavior: "instant" }),
  );
  await gallery.getByRole("button", { name: "Kerala", exact: true }).click();
  assert.equal(
    await gallery
      .getByRole("button", { name: "Kerala", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await gallery.getByRole("button", { name: "All", exact: true }).click();
  await gallery.locator(".gallery-tile").first().click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const original = await dialog
    .locator(".gallery-lightbox-image")
    .getAttribute("src");
  await dialog
    .locator(".gallery-lightbox-toolbar")
    .getByRole("button", { name: "Zoom into photo" })
    .click();
  await page.waitForFunction(
    () =>
      parseFloat(
        getComputedStyle(document.querySelector(".gallery-lightbox-image"))
          .scale,
      ) > 1.5,
  );
  await dialog
    .locator(".gallery-lightbox-toolbar")
    .getByRole("button", { name: "Zoom out of photo" })
    .click();
  await dialog.getByRole("button", { name: "Next photo" }).click();
  assert.notEqual(
    await dialog.locator(".gallery-lightbox-image").getAttribute("src"),
    original,
  );
  await dialog.locator(".gallery-thumbnail").nth(2).click();
  assert.equal(
    await dialog
      .locator(".gallery-thumbnail")
      .nth(2)
      .getAttribute("aria-pressed"),
    "true",
  );
  if (viewport.name === "desktop") {
    const photo = await dialog
      .locator(".gallery-lightbox-image")
      .getAttribute("src");
    await dialog.getByRole("button", { name: "Play photo slideshow" }).click();
    await page.waitForFunction(
      (src) =>
        document
          .querySelector(".gallery-lightbox-image")
          .getAttribute("src") !== src,
      photo,
      { timeout: 9000 },
    );
    await dialog.getByRole("button", { name: "Pause photo slideshow" }).click();
  }
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });

  if (viewport.width >= 768) {
    const panel = page.locator(".destination-panel").nth(1);
    await panel.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await panel.hover();
    assert.ok((await panel.getAttribute("class")).includes("is-active"));
    await page.locator(".destination-panel").nth(2).focus();
    assert.ok(
      (
        await page.locator(".destination-panel").nth(2).getAttribute("class")
      ).includes("is-active"),
    );
  }

  const reviews = page.locator("#reviews .review-marquee");
  await reviews.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.mouse.move(0, 0);
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector(".review-marquee-track"))
        .animationPlayState === "running",
  );
  const initial = await reviews
    .locator(".review-marquee-track")
    .evaluate((node) => getComputedStyle(node).transform);
  await page.waitForTimeout(350);
  assert.notEqual(
    await reviews
      .locator(".review-marquee-track")
      .evaluate((node) => getComputedStyle(node).transform),
    initial,
  );
  const pause = page.getByRole("button", {
    name: "Pause automatic review scrolling",
  });
  await pause.click();
  assert.equal(await reviews.getAttribute("data-moving"), "false");
  const paused = await reviews
    .locator(".review-marquee-track")
    .evaluate((node) => getComputedStyle(node).transform);
  await page.waitForTimeout(250);
  assert.equal(
    await reviews
      .locator(".review-marquee-track")
      .evaluate((node) => getComputedStyle(node).transform),
    paused,
  );

  if (viewport.name === "desktop") {
    const rail = page.locator("#saudi-packages .travel-rail");
    await rail.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.mouse.move(0, 0);
    const initialScroll = await rail.evaluate((node) => node.scrollLeft);
    await page.waitForFunction(
      (position) =>
        document.querySelector("#saudi-packages .travel-rail").scrollLeft >
        position + 5,
      initialScroll,
      { timeout: 9000 },
    );
    await page
      .locator("#saudi-packages")
      .getByRole("button", { name: /Pause .* automatic scrolling/ })
      .click();
  }
  await page.getByRole("button", { name: "Back to top", exact: true }).click();
  await page.waitForFunction(() => scrollY < 3);
  await page.waitForFunction(
    () => document.querySelector(".travel-navbar").dataset.scrolled === "false",
  );
  const heroVideo = page.locator("#home video");
  assert.equal(await heroVideo.count(), 1);
  assert.equal(
    await heroVideo.locator("source").getAttribute("src"),
    "/hero.mp4",
  );
  assert.equal(
    await heroVideo.getAttribute("poster"),
    null,
    "Normal playback uses the travel video directly, without a different poster flashing first",
  );
  await page.waitForFunction(
    () => document.querySelector("#home video")?.paused === false,
    { timeout: 8000 },
  );
  const footerCta = page.getByRole("link", { name: "Let's make it happen" });
  await footerCta.scrollIntoViewIfNeeded();
  const footerCtaStyles = await footerCta.evaluate((node) => ({
    color: getComputedStyle(node).color,
    backgroundImage: getComputedStyle(node).backgroundImage,
  }));
  assert.equal(footerCtaStyles.color, "rgb(255, 255, 255)");
  assert.notEqual(footerCtaStyles.backgroundImage, "none");
  if (viewport.name === "desktop") {
    await page.screenshot({
      path: path.join(screenshots, "desktop-footer-cta.png"),
    });
  }
  return {
    galleryFiltersAndLightbox: "passed",
    destinationPanels: "passed",
    reviewMovementAndPause: "passed",
    packageAutoplay:
      viewport.name === "desktop" ? "passed" : "checked on desktop",
    backToTopAndHeroVideo: "passed",
    footerGradientCta: "passed",
  };
}

let server;
let browser;
const results = [];
try {
  browser = await chromium.launch({ executablePath, headless: true });
  server = await createServer({
    root,
    server: { host: "127.0.0.1", port: 0, strictPort: false, ws: false },
    appType: "custom",
  });
  server.middlewares.use(async (request, response, next) => {
    if (!request.url?.startsWith("/__motion-preview.html")) return next();
    try {
      const html = await server.transformIndexHtml(
        "/__motion-preview.html",
        '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><div id="root"></div><script type="module" src="/scripts/motion-preview.tsx"></script></body></html>',
      );
      response.setHeader("Content-Type", "text/html");
      response.end(html);
    } catch (error) {
      next(error);
    }
  });
  await server.listen();
  const address = server.httpServer.address();
  const url = `http://127.0.0.1:${address.port}/__motion-preview.html`;
  for (const viewport of [
    { name: "wide-desktop", width: 1880, height: 1000 },
    { name: "desktop", width: 1440, height: 1000 },
    { name: "tablet", width: 768, height: 900 },
    { name: "tablet-landscape", width: 1024, height: 768 },
    { name: "mobile", width: 390, height: 844 },
    { name: "small-mobile", width: 320, height: 740 },
  ]) {
    const mobile = viewport.width < 768;
    const touch = viewport.width < 1280;
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: mobile,
      hasTouch: touch,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await context.route("**/*", (route) =>
      route.request().url().startsWith(`http://127.0.0.1:${address.port}/`)
        ? route.continue()
        : route.abort(),
    );
    await page.goto(url);
    await page
      .locator("#international-packages [data-journey-card]")
      .first()
      .waitFor();
    await page
      .getByRole("heading", {
        level: 1,
        name: "Journeys worth remembering",
      })
      .waitFor();
    await page.waitForTimeout(900);
    assert.equal(
      await page.getByRole("link", { name: "Explore holidays" }).count(),
      1,
    );
    assert.equal(
      await page.locator('#home a[href="#discovery-planner"]').count(),
      1,
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      true,
      `No horizontal overflow at ${viewport.name}`,
    );
    await page.screenshot({
      path: path.join(screenshots, `${viewport.name}-hero.png`),
      fullPage: false,
    });
    if (viewport.name === "desktop") {
      const keralaTop = await page
        .locator("#kerala-packages")
        .evaluate((node) => node.getBoundingClientRect().top + scrollY);
      await page.evaluate(
        (top) => scrollTo({ top: top - 260, behavior: "instant" }),
        keralaTop,
      );
      await page.waitForTimeout(900);
      await page.screenshot({
        path: path.join(screenshots, "desktop-journey-seam.png"),
      });
    }
    if (viewport.width >= 1280) {
      assert.ok(
        (await page
          .locator(".travel-navbar")
          .evaluate((node) => node.getBoundingClientRect().height)) <= 90,
        `Compact desktop navbar at ${viewport.name}`,
      );
      const desktopNav = page.getByRole("navigation", {
        name: "Main navigation",
      });
      assert.equal(
        await desktopNav.getByRole("link", { name: "Flights" }).count(),
        1,
      );
      await desktopNav.getByRole("button", { name: /Services/ }).click();
      await page.getByRole("menuitem", { name: /Umrah/ }).waitFor();
      await page.keyboard.press("Escape");
    }
    await page.addStyleTag({
      content: "html { scroll-behavior: auto !important; }",
    });
    const international = await checkScrollSection(
      page,
      "international-packages",
      `${viewport.name}-international`,
    );
    const internationalFlip = await checkFlip(
      page,
      "international-packages",
      "international",
      touch,
      `${viewport.name}-international`,
    );
    const kerala = await checkScrollSection(
      page,
      "kerala-packages",
      `${viewport.name}-kerala`,
    );
    const keralaFlip = await checkFlip(
      page,
      "kerala-packages",
      "kerala",
      touch,
      `${viewport.name}-kerala`,
    );
    const interactions = await checkSiteInteractions(page, viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(
      () =>
        document.querySelector("#international-packages").dataset
          .reducedMotion === "true",
    );
    await page.waitForFunction(
      () => document.querySelector("#home video")?.paused === true,
    );
    for (const id of ["international-packages", "kerala-packages"]) {
      const section = page.locator(`#${id}`);
      await section.evaluate((node) =>
        node.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      assert.equal(
        await section
          .locator(".journey-card-motion")
          .first()
          .evaluate((node) => getComputedStyle(node).transform),
        "none",
      );
      assert.equal(
        await section
          .locator(".journey-card-motion")
          .first()
          .evaluate((node) => getComputedStyle(node).opacity),
        "1",
      );
    }
    const card = page
      .locator("#international-packages .journey-polaroid")
      .first();
    const packageTitle = await card.locator("h3").innerText();
    await card.locator(".journey-front").focus();
    await page.keyboard.press("Enter");
    await card.locator(".journey-details-link").focus();
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { level: 1, name: packageTitle }).waitFor();
    assert.deepEqual(errors, [], "No browser runtime errors are allowed");
    results.push({
      viewport,
      international,
      internationalFlip,
      kerala,
      keralaFlip,
      interactions,
      reducedMotion: "passed",
      packageNavigation: "passed",
    });
    console.log(
      `${viewport.name}: both flight routes, card flips, scroll reversal, touch/keyboard, gallery, reviews and reduced motion passed`,
    );
    await context.close();
  }
  await writeFile(
    path.join(screenshots, "results.json"),
    JSON.stringify(results, null, 2),
  );
  console.log(`Browser verification passed. Screenshots: ${screenshots}`);
} finally {
  await browser?.close();
  await server?.close();
}
