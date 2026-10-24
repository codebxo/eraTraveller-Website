/* eslint-disable @typescript-eslint/no-explicit-any -- isolated in-memory Supabase fixture */
// Isolated browser fixture. No real account or Supabase data is used.
import React from "react";
import { createRoot } from "react-dom/client";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { getRouter } from "../src/router";
import { supabase } from "../src/lib/supabase";
import { defaultSiteContent } from "../src/config/content";
import { packages, destinations, gallery } from "../src/data/mock";
import "../src/styles.css";

if (!supabase)
  throw new Error(
    "The browser fixture needs the fake Supabase environment supplied by its runner.",
  );
const source = [
  packages.find((p) => p.destination === "AlUla")!,
  packages[0]!,
  packages[1]!,
  packages.find((p) => /Munnar/i.test(p.destination))!,
];
const fixturePackages = source.map((p, index) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  country: p.country,
  destination: p.destination,
  days: p.days,
  nights: p.nights,
  price: p.price,
  discount_price: null,
  short_description: p.shortDescription,
  overview: p.overview,
  images: p.images,
  categories: p.categories,
  featured: false,
  published: true,
  created_at: `2026-10-${20 + index}`,
  highlights: [],
  itinerary: [],
  faq: [],
  included: [],
  excluded: [],
  important_info: [],
  terms: [],
  cancellation_policy: [],
  hotel: "",
  transportation: "",
  flight_info: "",
  availability: "",
  homepage_placements:
    index === 0
      ? { saudi: 1 }
      : index === 3
        ? { kerala: 1 }
        : { international: index },
}));
const tables: Record<string, any[]> = {
  packages: fixturePackages,
  site_content: ["draft", "published"].map((id) => ({
    id,
    body: structuredClone(defaultSiteContent),
    updated_at: new Date().toISOString(),
  })),
  cms_seed_state: ["packages", "destinations", "gallery", "reviews"].map(
    (id) => ({ id }),
  ),
  cms_collection_drafts: [],
  destinations: destinations.map((d) => ({
    ...d,
    package_count: d.packageCount,
  })),
  gallery: gallery,
  reviews: [],
};

supabase.auth.getSession = async () =>
  ({
    data: {
      session: { user: { id: "fixture-admin", email: "fixture@example.test" } },
    },
    error: null,
  }) as any;
supabase.auth.onAuthStateChange = (() => ({
  data: { subscription: { unsubscribe() {} } },
})) as any;
supabase.from = ((table: string) => {
  let operation = "select";
  let payload: any[] = [];
  let single = false;
  let order: string | undefined;
  let ascending = true;
  const filters: ((row: any) => boolean)[] = [];
  const query = {
    select() {
      return query;
    },
    eq(key: string, value: unknown) {
      filters.push((row) => row[key] === value);
      return query;
    },
    in(key: string, values: unknown[]) {
      filters.push((row) => values.includes(row[key]));
      return query;
    },
    order(key: string, options?: { ascending?: boolean }) {
      order = key;
      ascending = options?.ascending !== false;
      return query;
    },
    maybeSingle() {
      single = true;
      return query;
    },
    upsert(value: unknown) {
      operation = "upsert";
      payload = structuredClone(Array.isArray(value) ? value : [value]);
      return query;
    },
    delete() {
      operation = "delete";
      return query;
    },
    then(resolve: any, reject: any) {
      return Promise.resolve()
        .then(() => {
          const current = tables[table] ?? [];
          if (operation === "upsert") {
            const key =
              table === "packages"
                ? "slug"
                : table === "cms_collection_drafts"
                  ? "collection"
                  : "id";
            for (const item of payload) {
              const index = current.findIndex((row) => row[key] === item[key]);
              if (index >= 0) current[index] = { ...current[index], ...item };
              else current.push({ id: crypto.randomUUID(), ...item });
            }
            tables[table] = current;
          }
          if (operation === "delete")
            tables[table] = current.filter(
              (row) => !filters.every((filter) => filter(row)),
            );
          let data = tables[table]!.filter((row) =>
            filters.every((filter) => filter(row)),
          );
          if (order)
            data = [...data].sort(
              (a, b) =>
                String(a[order!]).localeCompare(String(b[order!])) *
                (ascending ? 1 : -1),
            );
          return {
            data: structuredClone(single ? (data[0] ?? null) : data),
            error: null,
          };
        })
        .then(resolve, reject);
    },
  };
  return query;
}) as any;

const router = getRouter();
router.update({ history: createMemoryHistory({ initialEntries: ["/admin"] }) });
router.options.context.queryClient.setDefaultOptions({
  queries: { retry: false, staleTime: 0 },
});
(window as any).cmsFixture = {
  tables,
  navigate: (to: string) => router.navigate({ to }),
};
await router.load();
createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
