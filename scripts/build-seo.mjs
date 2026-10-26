import { build } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const sample = process.argv.includes("--sample-data");
const modeIndex = process.argv.indexOf("--mode");
const mode = modeIndex >= 0 ? process.argv[modeIndex + 1] : "production";
if (!mode) throw new Error("--mode requires a Vite build mode.");

// Offline verification is explicit and writes outside the deployable dist.
if (sample) {
  process.env.VITE_SUPABASE_URL = "";
  process.env.VITE_SUPABASE_ANON_KEY = "";
  process.env.VITE_API_BASE_URL = "";
}
const outDir = path.join(root, sample ? ".preview/seo/client" : "dist");
const serverDir = path.join(root, sample ? ".preview/seo/server" : "dist-ssr");

await build({ root, mode, build: { outDir } });
await build({
  root,
  mode,
  build: { ssr: "src/entry-prerender.tsx", outDir: serverDir },
});

// Bound CMS requests during builds; never deploy sample pages after a CMS error.
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init = {}) =>
  originalFetch(input, {
    ...init,
    signal: AbortSignal.any([
      ...(init.signal ? [init.signal] : []),
      AbortSignal.timeout(20000),
    ]),
  });

try {
  const { loadPublicData, renderPage, SITE_URL } = await import(
    pathToFileURL(path.join(serverDir, "entry-prerender.js"))
  );
  const data = await loadPublicData();
  const template = await readFile(path.join(outDir, "index.html"), "utf8");
  const head = template.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
  if (!head)
    throw new Error("The built app is missing its HTML head template.");

  const paths = [
    "/",
    "/tours",
    "/destinations",
    "/gallery",
    "/reviews",
    "/about",
    "/contact",
    "/ticketing",
  ];
  const seen = new Set();
  for (const pkg of data.packages) {
    if (!/^[a-z0-9][a-z0-9_-]*$/i.test(pkg.slug))
      throw new Error(
        "A published tour has an invalid URL slug. Fix it in the content studio before deploying.",
      );
    if (seen.has(pkg.slug))
      throw new Error("Published tours must have unique URL slugs.");
    seen.add(pkg.slug);
    paths.push(`/tours/${pkg.slug}`);
  }

  for (const route of [...paths, "/admin"]) {
    const { html, status } = await renderPage(route, head, data);
    if (status !== 200)
      throw new Error(
        `Expected a public page at ${route}, received ${status}.`,
      );
    const filename =
      route === "/"
        ? path.join(outDir, "index.html")
        : path.join(outDir, `${route.slice(1)}.html`);
    await mkdir(path.dirname(filename), { recursive: true });
    await writeFile(filename, html);
  }
  const missing = await renderPage("/__missing_page__", head, data);
  if (missing.status !== 404)
    throw new Error("Missing routes must return 404.");
  await writeFile(path.join(outDir, "404.html"), missing.html);

  const xml = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  await writeFile(
    path.join(outDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((route) => `  <url><loc>${xml(SITE_URL + route)}</loc></url>`).join("\n")}\n</urlset>\n`,
  );
  await writeFile(
    path.join(outDir, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  );
  // Netlify-compatible clean paths and a real unknown-route 404.
  await writeFile(
    path.join(outDir, "_redirects"),
    [
      ...[...paths, "/admin"]
        .filter((route) => route !== "/")
        .map((route) => `${route} ${route}.html 200`),
      "/* /404.html 404",
    ].join("\n") + "\n",
  );
  console.log(
    `Generated ${paths.length} indexable pages, admin noindex HTML, 404.html, and the published-tour sitemap${sample ? " (offline sample data)" : ""}.`,
  );
} catch (error) {
  throw new Error(
    "SEO build failed. Verify the configured public CMS/API is reachable and its published data is valid. No fallback catalogue was deployed.",
    { cause: error },
  );
} finally {
  globalThis.fetch = originalFetch;
}
