import { useLanguage } from "@/i18n/LanguageProvider";
import { useEffect, useMemo, useState } from "react";
import { Compass, Search, SlidersHorizontal, X } from "lucide-react";
import { PackageCard } from "@/components/PackageCard";
import { Reveal } from "@/components/Reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { TourPackage, HomepagePackageSection } from "@/types";
import { packagePlacements, packageSections } from "@/config/homepageSections";

const regions = [
  { key: "all", label: "All journeys" },
  { key: "saudi", label: "Saudi Arabia" },
  { key: "international", label: "International" },
  { key: "kerala", label: "Kerala" },
  { key: "day-tours", label: "Day experiences" },
];
const sorts = {
  popular: "Recommended",
  newest: "Recently added",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
type SortKey = keyof typeof sorts;
const keralaPlaces = /kerala|munnar|wayanad|kumarakom|varkala|alleppey|kochi/i;
export function packageMatchesRegion(pkg: TourPackage, region: string) {
  return packageSections.some((section) => section.id === region)
    ? packagePlacements(pkg)[region as HomepagePackageSection] !== undefined
    : true;
}

export function PackagesExplorer({
  packages,
  loading,
  showControls = true,
  initialDestination = "",
  initialRegion = "",
  initialQuery = "",
  initialCategory = "",
}: {
  packages: TourPackage[];
  loading?: boolean;
  showControls?: boolean;
  initialDestination?: string;
  initialRegion?: string;
  initialQuery?: string;
  initialCategory?: string;
}) {
  const { t } = useLanguage();

  const [region, setRegion] = useState(initialRegion || "all");
  const [destination, setDestination] = useState(initialDestination);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortKey>("popular");
  useEffect(() => {
    setRegion(initialRegion || "all");
    setDestination(initialDestination);
    setQuery(initialQuery);
    setCategory(initialCategory);
  }, [initialRegion, initialDestination, initialQuery, initialCategory]);
  const destinations = useMemo(
    () =>
      Array.from(
        new Set(packages.map((p) => p.destination).filter(Boolean)),
      ).sort(),
    [packages],
  );
  const categories = useMemo(
    () => Array.from(new Set(packages.flatMap((p) => p.categories))).sort(),
    [packages],
  );
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    const list = packages.filter(
      (p) =>
        packageMatchesRegion(p, region) &&
        (!destination ||
          `${p.destination} ${p.country} ${p.title}`
            .toLowerCase()
            .includes(destination.toLowerCase()) ||
          (destination.toLowerCase() === "kerala" &&
            keralaPlaces.test(p.destination))) &&
        (!category ||
          p.categories.some(
            (c) => c.toLowerCase() === category.toLowerCase(),
          )) &&
        (!search ||
          `${p.title} ${p.destination} ${p.country} ${p.shortDescription} ${t(p.title)} ${t(p.destination)} ${t(p.country)} ${t(p.shortDescription)}`
            .toLowerCase()
            .includes(search)),
    );
    const price = (p: TourPackage) => p.discountPrice ?? p.price;
    if (sort === "price-asc") return list.sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") return list.sort((a, b) => price(b) - price(a));
    if (sort === "newest")
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return list.sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.popularity - a.popularity,
    );
  }, [packages, region, destination, query, category, sort, t]);
  const reset = () => {
    setRegion("all");
    setDestination("");
    setQuery("");
    setCategory("");
    setSort("popular");
  };
  return (
    <div>
      {showControls && (
        <div className="mb-9 space-y-5">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            {regions.map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={region === r.key}
                onClick={() => {
                  setRegion(r.key);
                  setDestination("");
                }}
                className={cn(
                  "shrink-0 rounded-full border px-5 py-2.5 text-xs font-semibold transition",
                  region === r.key
                    ? "brand-gradient border-transparent text-primary-foreground shadow-soft"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
                )}
              >
                {t(r.label)}
              </button>
            ))}
          </div>
          <div className="grid items-end gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 md:grid-cols-[1.25fr_1fr_1fr_auto]">
            <label className="grid gap-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              {t("Find your journey")}
              <span className="focusable-field-shell flex items-center gap-2 rounded-xl border border-transparent bg-secondary/50 px-3">
                <Search className="size-4 shrink-0 text-primary" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("A place, a feeling, an adventure…")}
                  className="h-11 min-w-0 w-full bg-transparent text-sm font-normal tracking-normal text-foreground outline-none placeholder:text-muted-foreground normal-case"
                />
              </span>
            </label>
            <label className="grid gap-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              {t("Destination")}
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm font-normal tracking-normal text-foreground outline-none focus:border-accent normal-case"
              >
                <option value="">{t("Everywhere")}</option>
                {destination && !destinations.includes(destination) && (
                  <option value={destination}>{t(destination)}</option>
                )}
                {destinations.map((d) => (
                  <option key={d} value={d}>
                    {t(d)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
              {t("Travel style")}
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm font-normal tracking-normal text-foreground outline-none focus:border-accent normal-case"
              >
                <option value="">{t("Any travel style")}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {t(c)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-primary transition hover:bg-secondary"
            >
              <X className="size-3.5" />
              {t("Reset")}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-primary">
                {t(loading ? "Finding" : visible.length)}
              </span>{" "}
              {t(visible.length === 1 ? "journey" : "journeys")}
              {t(" to inspire your next escape")}
            </p>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              <span className="sr-only">{t("Sort packages")}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-transparent py-1 pe-2 font-medium text-foreground outline-none"
              >
                {Object.entries(sorts).map(([key, title]) => (
                  <option key={key} value={key}>
                    {t(title)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[460px] rounded-3xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-secondary/30 px-6 py-16 text-center">
          <Compass className="mx-auto size-9 text-accent" />
          <h3 className="mt-4 font-display text-xl font-bold text-primary">
            {t("Your next adventure is still out there")}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm/relaxed text-muted-foreground">
            {t(
              "Try a different destination or travel style. Our team can also create a journey around your plans.",
            )}
          </p>
          <button
            type="button"
            onClick={reset}
            className="brand-gradient mt-5 rounded-full px-5 py-2.5 text-xs font-semibold text-primary-foreground"
          >
            {t("Explore all journeys")}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((pkg, i) => (
            <Reveal key={pkg.id} delay={(i % 3) * 70}>
              <PackageCard pkg={pkg} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
