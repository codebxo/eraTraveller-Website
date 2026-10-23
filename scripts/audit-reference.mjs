import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const directory = path.join(root, ".preview", "reference");
await mkdir(directory, { recursive: true });
const executablePath = [
  process.env["CHROME_PATH"],
  chromium.executablePath(),
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));
const browser = await chromium.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1880, height: 1000 },
  });
  const response = await page.goto("https://www.leemholidays.com/", {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  await writeFile(
    path.join(directory, "reference-source.html"),
    await response.text(),
  );
  await page
    .getByRole("heading", { name: "International Packages", exact: true })
    .waitFor();
  await page.waitForFunction(() => {
    const card = document.querySelector(".polaroid-flip-card-inner");
    return card && getComputedStyle(card).transformStyle === "preserve-3d";
  });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.fonts.ready);
  await writeFile(
    path.join(directory, "rendered-source.html"),
    await page.content(),
  );
  const styles = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules].map((rule) => rule.cssText);
        } catch {
          return [];
        }
      })
      .join("\n"),
  );
  await writeFile(path.join(directory, "rendered-styles.css"), styles);
  await page.addStyleTag({
    content: "html { scroll-behavior: auto !important; }",
  });
  const headings = await page.locator("h2").evaluateAll((nodes) =>
    nodes.map((node) => ({
      title: node.textContent.trim(),
      top: node.getBoundingClientRect().top + window.scrollY,
      section: node.closest("section")?.id,
    })),
  );
  const frames = [];
  for (const [index, offset] of [-120, 150, 400, 650].entries()) {
    const international = page.getByRole("heading", {
      name: "International Packages",
      exact: true,
    });
    const top = await international.evaluate(
      (node) =>
        node.closest("section").getBoundingClientRect().top + window.scrollY,
    );
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      top + offset,
    );
    await page.waitForTimeout(1400);
    await page.screenshot({
      path: path.join(directory, `international-${index}.png`),
    });
    frames.push(
      await page.evaluate(() => ({
        scroll: scrollY,
        targets: [
          ...document.querySelectorAll(
            '[class*="plane"], [id*="plane"], [class*="polaroid"], [id*="flight"]',
          ),
        ]
          .filter(
            (node) =>
              node.tagName === "SECTION" ||
              node.tagName === "g" ||
              node.classList.contains("polaroid-flip-card") ||
              node.classList.contains("polaroid-flip-card-inner"),
          )
          .map((node) => ({
            tag: node.tagName,
            id: node.id,
            class:
              typeof node.className === "string"
                ? node.className
                : node.className.baseVal,
            transform: getComputedStyle(node).transform,
            style: node.getAttribute("style"),
            bounds: node.getBoundingClientRect().toJSON(),
          })),
      })),
    );
  }
  const internationalCard = page.locator(".polaroid-flip-card").first();
  await page.addStyleTag({
    content: ".polaroid-flip-card { animation-play-state: paused !important; }",
  });
  await internationalCard.evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await internationalCard.hover();
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: path.join(directory, "international-hover.png"),
  });
  for (const [index] of headings.entries()) {
    await page.evaluate(
      (y) =>
        window.scrollTo({ top: Math.max(0, y - 180), behavior: "instant" }),
      await page
        .locator("h2")
        .nth(index)
        .evaluate((node) => node.getBoundingClientRect().top + window.scrollY),
    );
    await page.waitForTimeout(950);
    await page.screenshot({
      path: path.join(directory, `section-${index}.png`),
    });
  }
  const assets = await page
    .locator("script[src], link[rel=stylesheet]")
    .evaluateAll((nodes) =>
      nodes.map(
        (node) => node.getAttribute("src") || node.getAttribute("href"),
      ),
    );
  await writeFile(
    path.join(directory, "audit.json"),
    JSON.stringify({ headings, frames, assets }, null, 2),
  );
  console.log(
    JSON.stringify(
      { headings, assets, screenshotDirectory: directory },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
