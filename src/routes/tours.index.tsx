import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Section";
import { PackagesExplorer } from "@/sections/PackagesExplorer";
import { packagesService } from "@/services/api";

export const Route = createFileRoute("/tours/")({
  head: () => ({
    meta: [
      { title: "Tour Packages — Domestic & International | eraTraveller" },
      {
        name: "description",
        content:
          "Browse holiday, honeymoon, family, adventure and luxury tour packages with flights, hotels and transfers included. Filter by type and sort by price.",
      },
      { property: "og:title", content: "Tour Packages | eraTraveller" },
      {
        property: "og:description",
        content: "Domestic and international tour packages with transparent, all-inclusive pricing.",
      },
      { property: "og:url", content: "/tours" },
    ],
    links: [{ rel: "canonical", href: "/tours" }],
  }),
  component: ToursPage,
});

function ToursPage() {
  const { data, isLoading } = useQuery({ queryKey: ["packages"], queryFn: packagesService.list });

  return (
    <>
      <PageHeader
        eyebrow="Tour Packages"
        title="Find the trip that fits"
        intro="Filter by travel style, sort by price and open any package for the full day-by-day itinerary."
      />
      <div className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <PackagesExplorer packages={data ?? []} loading={isLoading} />
        </div>
      </div>
    </>
  );
}
