import { useMemo, useState } from "react";
import { PackageCard } from "@/components/PackageCard";
import { Reveal } from "@/components/Reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { PackageCategory, TourPackage } from "@/types";

const filters = [
  "All",
  "International",
  "Domestic",
  "Family",
  "Honeymoon",
  "Adventure",
  "Luxury",
  "Budget",
  "Weekend",
] as const;

const sorts = {
  popular: "Most Popular",
  newest: "Newest",
  "price-asc": "Price Low → High",
  "price-desc": "Price High → Low",
} as const;

type SortKey = keyof typeof sorts;

export function PackagesExplorer({
  packages,
  loading,
  showControls = true,
}: {
  packages: TourPackage[];
  loading?: boolean;
  showControls?: boolean;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [destination, setDestination] = useState("All destinations");
  const [sort, setSort] = useState<SortKey>("popular");

  const destinations = useMemo(() => {
    return Array.from(new Set(packages.map((p) => p.destination).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  }, [packages]);

  const visible = useMemo(() => {
    const list = packages.filter((p) => {
      const matchesCategory = filter === "All" || p.categories.includes(filter as PackageCategory);
      const matchesDestination = destination === "All destinations" || p.destination === destination;
      return matchesCategory && matchesDestination;
    });
    const price = (p: TourPackage) => p.discountPrice ?? p.price;
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => price(a) - price(b));
      case "price-desc":
        return list.sort((a, b) => price(b) - price(a));
      case "newest":
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      default:
        return list.sort((a, b) => b.popularity - a.popularity);
    }
  }, [packages, filter, destination, sort]);

  return (
    <div>
      {showControls && (
        <div className="mb-10 grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start">
          <div className="no-scrollbar flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                  filter === f
                    ? "border-transparent brand-gradient text-primary-foreground shadow-soft"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-start gap-3 xl:justify-end">
            <label className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
              Destination
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="min-w-[170px] rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground outline-none focus:border-accent"
              >
                <option>All destinations</option>
                {destinations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground outline-none focus:border-accent"
              >
                {Object.entries(sorts).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[480px] rounded-3xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          No packages in this category yet — try another filter.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((pkg, i) => (
            <Reveal key={pkg.id} delay={(i % 3) * 90}>
              <PackageCard pkg={pkg} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
