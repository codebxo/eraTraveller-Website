import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/Section";
import { GalleryGrid } from "@/sections/GalleryGrid";
import { galleryService } from "@/services/api";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Travel Gallery — Tours, Hotels & Customer Moments | eraTraveller" },
      {
        name: "description",
        content:
          "Photos from our tours, destinations, partner hotels, group departures and the travellers who joined us.",
      },
      { property: "og:title", content: "Travel Gallery | eraTraveller" },
      { property: "og:description", content: "Moments from the road, shot by our guides and guests." },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const { data } = useQuery({ queryKey: ["gallery"], queryFn: galleryService.list });

  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="Moments from the road"
        intro="Real photographs from our departures — no stock libraries, no borrowed scenery."
      />
      <div className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <GalleryGrid images={data ?? []} />
        </div>
      </div>
    </>
  );
}
