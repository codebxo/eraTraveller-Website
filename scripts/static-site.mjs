import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
};

/** Static preview with the same filesystem routing and real 404s as deployment. */
export async function staticResponse(request, directory) {
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const url = new URL(request.url);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return new Response(null, { status: 400 });
  }
  const root = path.resolve(directory);
  const target = path.resolve(root, `.${pathname}`);
  if (target !== root && !target.startsWith(root + path.sep))
    return new Response(null, { status: 404 });
  if (pathname !== "/" && pathname.endsWith("/")) {
    return new Response(null, {
      status: 308,
      headers: { Location: url.pathname.replace(/\/+$/, "") + url.search },
    });
  }
  let filename;
  for (const candidate of [
    target,
    path.join(target, "index.html"),
    `${target}.html`,
  ]) {
    if (
      await stat(candidate)
        .then((info) => info.isFile())
        .catch(() => false)
    ) {
      filename = candidate;
      break;
    }
  }
  const status = filename ? 200 : 404;
  filename ||= path.join(root, "404.html");
  const content = await readFile(filename).catch(() =>
    Buffer.from("Page not found"),
  );
  return new Response(request.method === "HEAD" ? null : content, {
    status,
    headers: {
      "Content-Type":
        contentTypes[path.extname(filename)] || "application/octet-stream",
      "Cache-Control":
        path.basename(filename).includes("-") &&
        filename.startsWith(path.join(root, "assets") + path.sep)
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      ...(status === 404 ? { "X-Robots-Tag": "noindex" } : {}),
    },
  });
}
