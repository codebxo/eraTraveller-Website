import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { destinationsService, packagesService } from "@/services/api";
import type { Destination } from "@/types";

export const Route = createFileRoute("/destinations")({
  head: () =>
    completePageHead({
      meta: [
        { title: "Destinations We Cover | eraTraveller" },
        {
          name: "description",
          content:
            "Explore destinations and live tour packages from eraTraveller with curated itineraries and local support.",
        },
        { property: "og:title", content: "Destinations | eraTraveller" },
        {
          property: "og:description",
          content:
            "Explore destinations and find the right eraTraveller package for your next trip.",
        },
        {
          property: "og:url",
          content: "https://www.eratraveller.com/destinations",
        },
      ],
      links: [
        { rel: "canonical", href: "https://www.eratraveller.com/destinations" },
      ],
    }),
  component: DestinationsPage,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function DestinationsPage() {
  const { t } = useLanguage();

  const destinationsQuery = useQuery({
    queryKey: ["destinations"],
    queryFn: destinationsService.list,
  });
  const packagesQuery = useQuery({
    queryKey: ["packages"],
    queryFn: packagesService.list,
  });

  const destinations = (() => {
    const stored = destinationsQuery.data ?? [];
    const packages = packagesQuery.data ?? [];
    const byKey = new Map<string, Destination>();

    stored.forEach((d) => byKey.set(`${d.name}|${d.country}`.toLowerCase(), d));

    packages.forEach((pkg) => {
      const key = `${pkg.destination}|${pkg.country}`.toLowerCase();
      const existing = byKey.get(key);
      const image = pkg.images?.[0] || existing?.image || "";
      byKey.set(key, {
        id: existing?.id ?? `package-destination-${slugify(pkg.destination)}`,
        slug: existing?.slug ?? slugify(pkg.destination),
        name: pkg.destination,
        country: pkg.country,
        image,
        packageCount:
          (existing?.packageCount ?? 0) +
          (existing
            ? 0
            : packages.filter(
                (p) =>
                  p.destination === pkg.destination &&
                  p.country === pkg.country,
              ).length),
        blurb:
          existing?.blurb ||
          pkg.shortDescription ||
          `Explore our ${pkg.destination} travel packages.`,
      });
    });

    // Recalculate counts from published packages so the page remains accurate even when the
    // destinations table has no package_count values.
    const counts = new Map<string, number>();
    packages.forEach((pkg) => {
      const key = `${pkg.destination}|${pkg.country}`.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return Array.from(byKey.values())
      .map((d) => ({
        ...d,
        packageCount:
          counts.get(`${d.name}|${d.country}`.toLowerCase()) ?? d.packageCount,
      }))
      .filter((d) => d.name && d.image)
      .sort((a, b) => a.name.localeCompare(b.name));
  })();

  const loading = destinationsQuery.isLoading || packagesQuery.isLoading;
  const failed = destinationsQuery.isError && packagesQuery.isError;

  return (
    <>
      <PageHeader
        eyebrow="Destinations"
        title={t("Somewhere new is calling.")}
        intro="Golden deserts, green hills, vibrant cities and island shores. Find a place that feels like your next chapter."
      />

      <div className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {failed ? (
            <div className="rounded-3xl border border-border bg-secondary/30 p-10 text-center">
              <h2 className="font-display text-xl font-bold text-primary">
                {t("The destinations couldn't load")}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(
                  "Please try again or ask our team about your preferred destination.",
                )}
              </p>
              <button
                onClick={() => {
                  destinationsQuery.refetch();
                  packagesQuery.refetch();
                }}
                className="brand-gradient mt-5 rounded-full px-5 py-2.5 text-sm text-primary-foreground"
              >
                {t("Try again")}
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[420px] animate-pulse rounded-3xl bg-secondary"
                />
              ))}
            </div>
          ) : destinations.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
              <MapPin className="mx-auto size-10 text-accent" />
              <h2 className="mt-4 font-display text-2xl font-bold">
                {t("Destinations are being updated")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  "Our collection is being refreshed. Tell us where you'd like to go and our team can help you plan a journey around your dates.",
                )}
              </p>
              <Link
                to="/tours"
                className="mt-6 inline-flex items-center gap-2 rounded-full brand-gradient px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                {t("Browse Tour Packages ")}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((d, i) => (
                <Reveal key={`${d.name}-${d.country}`} delay={(i % 3) * 80}>
                  <article className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted shadow-soft">
                    <img
                      src={d.image}
                      alt={t(`${d.name}, ${d.country}`)}
                      loading={i < 3 ? "eager" : "lazy"}
                      width={1024}
                      height={1280}
                      className="size-full object-cover transition-transform duration-[700ms] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-primary-deep/90 via-primary-deep/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-primary-foreground">
                      <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-75">
                        {t(d.country)}
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-bold">
                        {t(d.name)}
                      </h2>
                      <p className="mt-2 line-clamp-2 text-sm opacity-85">
                        {t(d.blurb)}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-4">
                        <span className="text-sm font-medium opacity-85">
                          {d.packageCount}{" "}
                          {t(d.packageCount === 1 ? "package" : "packages")}
                        </span>
                        <Link
                          to="/tours"
                          search={{ destination: d.name }}
                          className="inline-flex items-center gap-1 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-white"
                        >
                          {t("Explore ")}
                          <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
