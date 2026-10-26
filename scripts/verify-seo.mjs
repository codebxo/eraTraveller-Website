import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { staticResponse } from "./static-site.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const directory = path.resolve(root, process.argv[2] || "dist");
const decode = (value) =>
  value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
const attrs = (tag) =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [
      match[1].toLowerCase(),
      decode(match[2]),
    ]),
  );
const meta = (head, key) =>
  [...head.matchAll(/<meta\b[^>]*>/gi)]
    .map((match) => attrs(match[0]))
    .filter((item) => item.name === key || item.property === key);
const headOf = (html) => html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] || "";
const get = (url, method = "GET") =>
  staticResponse(new Request(url, { method }), directory);

const sitemap = await readFile(path.join(directory, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) =>
  decode(match[1]),
);
assert(urls.length >= 8, "All public routes must be in the sitemap");
assert.equal(new Set(urls).size, urls.length, "No duplicate sitemap URLs");
const origin = new URL(urls[0]).origin;
const titles = new Set();
const localMedia = new Map();
let tourCount = 0;
for (const url of urls) {
  const response = await get(url);
  assert.equal(response.status, 200, url);
  const html = await response.text();
  for (const match of html.matchAll(/<(img|video|source)\b[^>]*>/gi)) {
    const media = attrs(match[0]);
    for (const field of ["src", "poster"]) {
      const value = media[field];
      if (value?.startsWith("/") && !value.startsWith("//")) {
        localMedia.set(
          value,
          match[1].toLowerCase() === "img" || field === "poster"
            ? "image/"
            : "video/",
        );
      }
    }
  }
  const head = headOf(html);
  const titleTags = [...head.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  assert.equal(titleTags.length, 1, `${url}: one title`);
  const title = decode(titleTags[0][1]);
  assert(!titles.has(title), `${url}: unique title`);
  titles.add(title);
  assert.equal(meta(head, "description").length, 1, `${url}: one description`);
  const description = meta(head, "description")[0].content;
  assert(description?.trim(), `${url}: nonempty description`);
  const canonicals = [...head.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => attrs(match[0]))
    .filter((link) => link.rel === "canonical");
  assert.deepEqual(
    canonicals.map((link) => link.href),
    [url],
    `${url}: exactly one self canonical`,
  );
  assert.equal(
    meta(head, "og:url")[0]?.content,
    url,
    `${url}: matching share URL`,
  );
  for (const key of ["og:title", "twitter:title"])
    assert.deepEqual(
      meta(head, key).map((item) => item.content),
      [title],
      `${url}: ${key}`,
    );
  for (const key of ["og:description", "twitter:description"])
    assert.deepEqual(
      meta(head, key).map((item) => item.content),
      [description],
      `${url}: ${key}`,
    );
  for (const key of ["og:image", "twitter:image"])
    assert.deepEqual(
      meta(head, key).map((item) => item.content),
      [`${origin}/og-image.jpg`],
      `${url}: logo preview only`,
    );
  assert.equal(meta(head, "og:image:width")[0]?.content, "1200");
  assert.equal(meta(head, "og:image:height")[0]?.content, "630");
  assert.equal(meta(head, "twitter:card")[0]?.content, "summary_large_image");
  assert(
    !meta(head, "robots").some((item) => item.content?.includes("noindex")),
    `${url}: indexable`,
  );
  assert.equal(
    [...html.matchAll(/<h1\b/gi)].length,
    1,
    `${url}: one main heading without JavaScript`,
  );
  assert(
    !html.includes('id="startup-fallback"'),
    `${url}: no loading overlay over the generated content`,
  );
  const scripts = [
    ...html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((match) => JSON.parse(match[1]));
  assert(
    scripts.some(
      (schema) =>
        schema["@type"] === "TravelAgency" &&
        schema.url === `${origin}/` &&
        schema.address?.addressCountry === "SA",
    ),
    `${url}: business schema present before JavaScript`,
  );
  const pathname = new URL(url).pathname;
  if (pathname.startsWith("/tours/")) {
    tourCount++;
    const trip = scripts.find((schema) => schema["@type"] === "TouristTrip");
    assert.equal(trip?.url, url, `${url}: tour schema URL`);
    assert.equal(trip?.itinerary?.["@type"], "ItemList");
    assert(
      !html.includes("Package unavailable"),
      `${url}: published tour rendered`,
    );
  }
  const payload = html.match(
    /<script id="page-data"[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];
  assert(payload, `${url}: public data snapshot`);
  const state = JSON.parse(payload);
  const reviews =
    state.queries.find((query) => query.queryKey[0] === "reviews")?.state
      .data || [];
  for (const review of reviews) {
    assert(
      !("email" in review) && !("phone" in review),
      "Review contact details must not be embedded in HTML",
    );
  }
  assert.equal(new URL(url).origin, origin);
}

for (const pathname of [
  "/does-not-exist",
  "/tours/unpublished-or-missing-tour",
  "/assets/missing.js",
]) {
  const response = await get(origin + pathname);
  assert.equal(response.status, 404, pathname);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert(
    meta(headOf(await response.text()), "robots").some((item) =>
      item.content.includes("noindex"),
    ),
  );
}
const admin = await get(origin + "/admin");
assert.equal(admin.status, 200);
assert(
  meta(headOf(await admin.text()), "robots").some(
    (item) => item.content === "noindex, nofollow",
  ),
);
assert(!urls.some((url) => new URL(url).pathname.startsWith("/admin")));
assert(!urls.some((url) => new URL(url).pathname === "/404"));
const robots = await readFile(path.join(directory, "robots.txt"), "utf8");
assert(!robots.includes("Disallow: /admin"));
assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`));

const image = await get(origin + "/og-image.jpg");
assert.equal(image.status, 200);
assert.equal(image.headers.get("content-type"), "image/jpeg");
const jpeg = Buffer.from(await image.arrayBuffer());
assert.equal(jpeg.readUInt16BE(0), 0xffd8);
let dimensions;
for (let offset = 2; offset < jpeg.length;) {
  const marker = jpeg.readUInt16BE(offset);
  const length = jpeg.readUInt16BE(offset + 2);
  if ([0xffc0, 0xffc1, 0xffc2].includes(marker)) {
    dimensions = [jpeg.readUInt16BE(offset + 7), jpeg.readUInt16BE(offset + 5)];
    break;
  }
  offset += 2 + length;
}
assert.deepEqual(dimensions, [1200, 630]);
const assets = await readdir(path.join(directory, "assets"));
for (const [mediaPath, contentType] of localMedia) {
  const response = await get(origin + mediaPath, "HEAD");
  assert.equal(
    response.status,
    200,
    `Published media must exist: ${mediaPath}`,
  );
  assert(
    response.headers.get("content-type")?.startsWith(contentType),
    `Published media must have the right content type: ${mediaPath}`,
  );
}
for (const ext of [".js", ".css"]) {
  const asset = assets.find((item) => item.endsWith(ext));
  assert(asset, `A ${ext} bundle was built`);
  const response = await get(`${origin}/assets/${asset}`);
  assert.equal(response.status, 200);
  assert(
    response.headers
      .get("content-type")
      .includes(ext === ".js" ? "javascript" : "css"),
  );
}
const headResponse = await get(origin + "/about", "HEAD");
assert.equal(headResponse.status, 200);
assert.equal(await headResponse.text(), "");
assert.equal((await get(origin + "/about/")).status, 308);
const filtered = await get(origin + "/tours?region=saudi&q=riyadh");
assert.equal(
  meta(headOf(await filtered.text()), "og:url")[0]?.content,
  `${origin}/tours`,
);
const vercel = JSON.parse(
  await readFile(path.join(root, "vercel.json"), "utf8"),
);
assert(
  !vercel.rewrites?.some((rewrite) => rewrite.destination === "/index.html"),
);
assert(
  !(await readFile(path.join(root, "render.yaml"), "utf8")).includes(
    "destination: /index.html",
  ),
);

// Exercise router statuses independently of the filesystem preview.
const serverDir = directory.endsWith(path.join("seo", "client"))
  ? path.join(directory, "..", "server")
  : path.join(root, "dist-ssr");
const { loadPublicData, renderPage } = await import(
  pathToFileURL(path.join(serverDir, "entry-prerender.js"))
);
// The build data already exists in public snapshots; do not refetch the CMS.
const home = await readFile(path.join(directory, "index.html"), "utf8");
const homeData = JSON.parse(
  home.match(/<script id="page-data"[^>]*>([\s\S]*?)<\/script>/)[1],
);
const query = (key) =>
  homeData.queries.find((item) => item.queryKey[0] === key)?.state.data;
const data = {
  content: query("site-content"),
  packages: query("packages"),
  destinations: query("destinations"),
  gallery: query("gallery"),
  reviews: query("reviews"),
};
assert.equal(typeof loadPublicData, "function");
const missing = await renderPage(
  "/tours/unpublished-or-missing-tour",
  "",
  data,
);
assert.equal(missing.status, 404, "The router must distinguish missing tours");
assert(
  meta(headOf(missing.html), "robots").some((item) =>
    item.content.includes("noindex"),
  ),
);
if (data.packages.length) {
  const hostile = structuredClone(data);
  hostile.packages[0].title = "A tour </script><script>alert(1)</script>";
  hostile.packages[0].overview =
    "A description </script><script>alert(2)</script>";
  const result = await renderPage(
    `/tours/${hostile.packages[0].slug}`,
    "",
    hostile,
  );
  assert(
    !result.html.includes("<script>alert("),
    "CMS text cannot escape JSON script elements",
  );
}
console.log(
  `SEO checks passed: ${urls.length} public pages (${tourCount} tours), unique canonicals and titles, complete logo cards, schema, sitemap, admin noindex, asset delivery, and real 404 responses.`,
);
