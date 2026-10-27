import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Section";
import { PackagesExplorer } from "@/sections/PackagesExplorer";
import { packagesService } from "@/services/api";

type TourSearch = {
  destination?: string | undefined;
  region?: string | undefined;
  category?: string | undefined;
  q?: string | undefined;
};

export const Route = createFileRoute("/tours/")({
  validateSearch: (search: Record<string, unknown>): TourSearch => ({
    destination:
      typeof search["destination"] === "string"
        ? search["destination"]
        : undefined,
    region:
      typeof search["region"] === "string" &&
      ["saudi", "international", "kerala", "day-tours"].includes(
        search["region"],
      )
        ? search["region"]
        : undefined,
    category:
      typeof search["category"] === "string" ? search["category"] : undefined,
    q: typeof search["q"] === "string" ? search["q"] : undefined,
  }),
  head: () =>
    completePageHead({
      meta: [
        { title: "Tour Packages — Domestic & International | eraTraveller" },
        {
          name: "description",
          content:
            "Browse Saudi Arabia, international and Kerala journeys and day experiences. Filter by destination, travel style and price.",
        },
        { property: "og:title", content: "Tour Packages | eraTraveller" },
        {
          property: "og:description",
          content:
            "Explore destinations, compare itineraries and request a tailored quotation.",
        },
        { property: "og:url", content: "https://www.eratraveller.com/tours" },
      ],
      links: [{ rel: "canonical", href: "https://www.eratraveller.com/tours" }],
    }),
  component: ToursPage,
});

function ToursPage() {
  const { t } = useLanguage();

  const search = Route.useSearch();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["packages"],
    queryFn: packagesService.list,
  });

  return (
    <>
      <PageHeader
        eyebrow="Tour Packages"
        title={t("A world of possibilities. Your kind of journey.")}
        intro="From Saudi mountain escapes to faraway island days, discover carefully considered journeys and make them your own."
      />
      <div className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {isError ? (
            <div className="rounded-3xl border border-border bg-secondary/30 p-10 text-center">
              <h2 className="font-display text-xl font-bold text-primary">
                {t("We couldn't load the journeys")}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(
                  "Please try again or contact our travel team for help planning your trip.",
                )}
              </p>
              <button
                onClick={() => refetch()}
                className="brand-gradient mt-5 rounded-full px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                {t("Try again")}
              </button>
            </div>
          ) : (
            <PackagesExplorer
              packages={data ?? []}
              loading={isLoading}
              initialDestination={search["destination"] ?? ""}
              initialRegion={search["region"] ?? ""}
              initialQuery={search["q"] ?? ""}
              initialCategory={search["category"] ?? ""}
            />
          )}
        </div>
      </div>
    </>
  );
}
