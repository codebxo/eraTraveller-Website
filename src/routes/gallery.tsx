import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Section";
import { GalleryGrid } from "@/sections/GalleryGrid";
import { galleryService } from "@/services/api";

export const Route = createFileRoute("/gallery")({
  head: () =>
    completePageHead({
      meta: [
        {
          title:
            "Travel Gallery — Tours, Hotels & Customer Moments | eraTraveller",
        },
        {
          name: "description",
          content:
            "Photos from our tours, destinations, partner hotels, group departures and the travellers who joined us.",
        },
        { property: "og:title", content: "Travel Gallery | eraTraveller" },
        {
          property: "og:description",
          content: "Moments from the road, shot by our guides and guests.",
        },
        { property: "og:url", content: "https://www.eratraveller.com/gallery" },
      ],
      links: [
        { rel: "canonical", href: "https://www.eratraveller.com/gallery" },
      ],
    }),
  component: GalleryPage,
});

function GalleryPage() {
  const { t } = useLanguage();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["gallery"],
    queryFn: galleryService.list,
  });

  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title={t("Little moments. Lasting memories.")}
        intro="A window into the places, landscapes and experiences that make us fall in love with travel."
      />
      <div className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] animate-pulse rounded-3xl bg-secondary"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-3xl border border-border p-12 text-center">
              <p className="text-muted-foreground">
                {t("The gallery couldn't load. Please try again in a moment.")}
              </p>
              <button
                onClick={() => refetch()}
                className="brand-gradient mt-4 rounded-full px-5 py-2.5 text-sm text-primary-foreground"
              >
                {t("Try again")}
              </button>
            </div>
          ) : (
            <GalleryGrid images={data ?? []} />
          )}
        </div>
      </div>
    </>
  );
}
