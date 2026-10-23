import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const targetUrl =
  process.argv[2] ||
  process.env["LOCAL_PREVIEW_URL"] ||
  "http://localhost:5173/";
const isSamplePreview = targetUrl.includes("/scripts/motion-preview.html");
const directory = fileURLToPath(
  new URL(
    isSamplePreview ? "../.preview/local-preview/" : "../.preview/local/",
    import.meta.url,
  ),
);
await mkdir(directory, { recursive: true });
const executablePath = [
  process.env["CHROME_PATH"],
  chromium.executablePath(),
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
const browser = await chromium.launch({ executablePath, headless: true });
const results = [];
try {
  for (const viewport of [
    { name: "desktop", width: 1440, height: 1000 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      hasTouch: viewport.width < 768,
      isMobile: viewport.width < 768,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(targetUrl, { waitUntil: "domcontentloaded" });
    await page.locator("#international-packages").waitFor();
    const publishedCatalogue = isSamplePreview
      ? { source: "local sample preview" }
      : await page.evaluate(async () => {
          const { packagesService } = await import("/src/services/api.ts");
          const rows = await packagesService.list();
          return {
            count: rows.length,
            byCountry: rows.reduce((counts, row) => {
              counts[row.country || "No country"] =
                (counts[row.country || "No country"] || 0) + 1;
              return counts;
            }, {}),
          };
        });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: "html { scroll-behavior: auto !important; }",
    });
    const sections = [];
    for (const id of [
      "international-packages",
      "kerala-packages",
      "destinations",
      "gallery",
      "reviews",
    ]) {
      const section = page.locator(`#${id}`);
      if (!(await section.count())) continue;
      await section.evaluate((node) =>
        scrollTo({
          top: node.getBoundingClientRect().top + scrollY - 150,
          behavior: "instant",
        }),
      );
      await page.waitForTimeout(1600);
      const data = await section.evaluate((node) => ({
        id: node.id,
        title: node.querySelector("h2")?.textContent.trim(),
        cards: node.querySelectorAll("[data-journey-card]").length,
        photographs: node.querySelectorAll("img").length,
        text: node.innerText.slice(0, 160),
        plane: Boolean(node.querySelector("[data-journey-plane]")),
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1,
      }));
      sections.push(data);
      assert.equal(
        data.overflow,
        false,
        `No horizontal page overflow in ${id}`,
      );
      if (
        isSamplePreview &&
        ["international-packages", "kerala-packages"].includes(id)
      )
        assert.equal(data.cards, 4);
      await page.screenshot({
        path: path.join(directory, `${viewport.name}-${id}.png`),
      });
    }
    assert.deepEqual(errors, []);
    results.push({
      viewport,
      publishedCatalogue,
      sections,
      runtimeErrors: errors,
    });
    await context.close();
  }
  await writeFile(
    path.join(directory, "results.json"),
    JSON.stringify(results, null, 2),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
