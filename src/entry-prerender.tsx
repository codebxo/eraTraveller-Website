/* eslint-disable react-refresh/only-export-components -- This is a build-only entry, not a hot-reloaded browser module. */

import { renderToString } from "react-dom/server";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { dehydrate } from "@tanstack/react-query";
import { getRouter } from "./router";
import { serializeJson } from "./lib/seo";
export { SITE_URL } from "./lib/seo";
import { contentService } from "./services/content";
import {
  destinationsService,
  galleryService,
  packagesService,
  reviewsService,
} from "./services/api";

export async function loadPublicData() {
  const [content, packages, destinations, gallery, reviews] = await Promise.all(
    [
      contentService.published(),
      packagesService.list(),
      destinationsService.list(),
      galleryService.list(),
      reviewsService.listApproved(),
    ],
  );
  return {
    content,
    packages: packages.filter((pkg) => pkg.published),
    destinations,
    gallery,
    // Only fields used on public pages belong in generated HTML.
    reviews: reviews.map(
      ({ email: _email, phone: _phone, ...review }) => review,
    ),
  };
}

export async function renderPage(
  path: string,
  head: string,
  data: Awaited<ReturnType<typeof loadPublicData>>,
) {
  const router = getRouter();
  router.update({
    history: createMemoryHistory({ initialEntries: [path] }),
    context: router.options.context,
    isServer: true,
  });
  const queryClient = router.options.context.queryClient;
  queryClient.setQueryData(["site-content"], data.content);
  queryClient.setQueryData(["packages"], data.packages);
  queryClient.setQueryData(["destinations"], data.destinations);
  queryClient.setQueryData(["gallery"], data.gallery);
  queryClient.setQueryData(["reviews"], data.reviews);
  for (const pkg of data.packages)
    queryClient.setQueryData(["package", pkg.slug], pkg);

  await router.load();
  const failedMatch = router.state.matches.find(
    (match) => match.status === "error",
  );
  if (failedMatch)
    throw new Error(`Cannot render ${path}: route loader failed`, {
      cause: failedMatch.error,
    });
  const status = router.state.statusCode;
  const keys = new Set(["site-content"]);
  if (path === "/")
    ["packages", "destinations", "gallery", "reviews"].forEach((key) =>
      keys.add(key),
    );
  if (path === "/tours" || path.startsWith("/tours/")) keys.add("packages");
  if (path.startsWith("/tours/")) keys.add("package");
  if (path === "/destinations")
    ["packages", "destinations"].forEach((key) => keys.add(key));
  if (path === "/reviews") keys.add("reviews");
  if (path === "/gallery") keys.add("gallery");
  const state = serializeJson(
    dehydrate(queryClient, {
      shouldDehydrateQuery: (query) =>
        keys.has(String(query.queryKey[0])) &&
        (query.queryKey[0] !== "package" ||
          path === `/tours/${query.queryKey[1]}`),
    }),
  );
  const html =
    "<!doctype html>" +
    renderToString(
      <html lang="en" data-prerendered="true">
        <head dangerouslySetInnerHTML={{ __html: head }} />
        <body>
          <div id="root">
            <RouterProvider router={router} />
          </div>
          <script
            id="page-data"
            type="application/json"
            dangerouslySetInnerHTML={{ __html: state }}
          />
        </body>
      </html>,
    );
  queryClient.clear();
  return { html, status };
}
