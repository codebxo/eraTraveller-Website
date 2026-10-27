import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/sections/Hero";
import { GalleryGrid } from "@/sections/GalleryGrid";
import { ReviewsCarousel } from "@/sections/ReviewsCarousel";
import { AboutPreview } from "@/sections/home/AboutPreview";
import { DestinationShowcase } from "@/sections/home/DestinationShowcase";
import { DiscoveryBar } from "@/sections/home/DiscoveryBar";
import { HomeSection } from "@/sections/home/HomeSection";
import { PackageCollection } from "@/sections/home/PackageCollection";
import { InternationalJourneys } from "@/sections/home/InternationalJourneys";
import { JourneyFlightOverlay } from "@/sections/home/JourneyFlightOverlay";
import {
  JourneyCTA,
  ServiceShowcase,
  UmrahShowcase,
} from "@/sections/home/ServiceShowcase";
import { useSiteContent } from "@/hooks/useSiteContent";
import type { ContentSection } from "@/config/content";
import { packagesForSection } from "@/config/homepageSections";
import {
  destinationsService,
  galleryService,
  packagesService,
  reviewsService,
} from "@/services/api";

export const Route = createFileRoute("/")({
  head: () =>
    completePageHead({
      meta: [
        { title: "eraTraveller — Journeys Worth Remembering" },
        {
          name: "description",
          content:
            "Explore Saudi Arabia, international holidays, Kerala escapes and memorable day tours with eraTraveller. Personal itineraries, flight assistance and comfortable journeys from Riyadh.",
        },
        {
          property: "og:title",
          content: "eraTraveller — Journeys Worth Remembering",
        },
        {
          property: "og:description",
          content:
            "Discover a new favourite place. Thoughtful holidays and personal travel planning with eraTraveller.",
        },
        { property: "og:url", content: "https://www.eratraveller.com/" },
      ],
      links: [{ rel: "canonical", href: "https://www.eratraveller.com/" }],
    }),
  component: Home,
});

function Home() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const packages = useQuery({
    queryKey: ["packages"],
    queryFn: packagesService.list,
  });
  const destinations = useQuery({
    queryKey: ["destinations"],
    queryFn: destinationsService.list,
  });
  const gallery = useQuery({
    queryKey: ["gallery"],
    queryFn: galleryService.list,
  });
  const reviews = useQuery({
    queryKey: ["reviews"],
    queryFn: reviewsService.listApproved,
  });
  const saudi = packagesForSection(packages.data ?? [], "saudi");
  const kerala = packagesForSection(packages.data ?? [], "kerala");
  const international = packagesForSection(
    packages.data ?? [],
    "international",
  );
  const dayTours = packagesForSection(packages.data ?? [], "day-tours");
  const umrah = content.services.find((service) => service.kind === "umrah");
  const wellness = content.services.filter(
    (service) => service.kind === "wellness",
  );
  const transport = content.services.filter(
    (service) => service.kind === "transport",
  );
  const whatsapp = `https://wa.me/${content.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello eraTraveller, I'd like some help planning a trip.")}`;
  const queryProps = {
    loading: packages.isLoading,
    error: packages.isError,
    onRetry: () => {
      void packages.refetch();
    },
  };
  const sectionText = (section: ContentSection) => ({
    eyebrow: section.eyebrow,
    title: section.title,
    description: section.description,
  });
  const renderSection = (section: ContentSection) => {
    switch (section.id) {
      case "saudi":
        return (
          <PackageCollection
            id="saudi-packages"
            {...sectionText(section)}
            packages={saudi}
            region="saudi"
            {...queryProps}
          />
        );
      case "umrah":
        return umrah ? (
          <UmrahShowcase service={umrah} {...sectionText(section)} />
        ) : null;
      case "international":
        return (
          <InternationalJourneys
            {...sectionText(section)}
            packages={international}
            {...queryProps}
          />
        );
      case "kerala":
        return (
          <InternationalJourneys
            {...sectionText(section)}
            packages={kerala}
            region="kerala"
            {...queryProps}
          />
        );
      case "destinations":
        return (
          <HomeSection
            id="destinations"
            {...sectionText(section)}
            actions={
              <Link
                to="/destinations"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {t("All destinations")}{" "}
                <ArrowUpRight size={15} className="ms-1 inline" />
              </Link>
            }
          >
            <DestinationShowcase
              destinations={destinations.data ?? []}
              loading={destinations.isLoading}
              error={destinations.isError}
              onRetry={() => {
                void destinations.refetch();
              }}
            />
          </HomeSection>
        );
      case "day-tours":
        return (
          <PackageCollection
            id="day-tours"
            {...sectionText(section)}
            packages={dayTours}
            region="day-tours"
            {...queryProps}
          />
        );
      case "wellness":
        return wellness.length ? (
          <HomeSection
            id="wellness"
            {...sectionText(section)}
            className="bg-secondary/45"
            actions={
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {t("Find your retreat")}{" "}
                <ArrowUpRight size={15} className="ms-1 inline" />
              </a>
            }
          >
            <ServiceShowcase services={wellness} />
          </HomeSection>
        ) : null;
      case "transport":
        return transport.length ? (
          <HomeSection id="transport" {...sectionText(section)}>
            <ServiceShowcase services={transport} transport />
          </HomeSection>
        ) : null;
      case "about":
        return <AboutPreview section={section} />;
      case "gallery":
        return (
          <HomeSection
            id="gallery"
            {...sectionText(section)}
            className="bg-secondary/45"
            actions={
              <Link
                to="/gallery"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {t("Explore the gallery")}{" "}
                <ArrowUpRight size={15} className="ms-1 inline" />
              </Link>
            }
          >
            {gallery.isError ? (
              <QueryError
                message="We couldn't load the gallery."
                onRetry={() => {
                  void gallery.refetch();
                }}
              />
            ) : gallery.isLoading ? (
              <div
                className="grid grid-cols-2 gap-5 sm:grid-cols-3"
                aria-busy="true"
                aria-label={t("Loading gallery")}
              >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="aspect-[4/3] animate-pulse rounded-3xl bg-secondary"
                  />
                ))}
              </div>
            ) : (
              <GalleryGrid images={(gallery.data ?? []).slice(0, 6)} />
            )}
          </HomeSection>
        );
      case "reviews":
        return (
          <HomeSection
            id="reviews"
            {...sectionText(section)}
            actions={
              <Link
                to="/reviews"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {t("Read all stories")}{" "}
                <ArrowUpRight size={15} className="ms-1 inline" />
              </Link>
            }
          >
            {reviews.isError ? (
              <QueryError
                message="We couldn't load the travel stories."
                onRetry={() => {
                  void reviews.refetch();
                }}
              />
            ) : reviews.isLoading ? (
              <div
                className="h-60 animate-pulse rounded-3xl bg-secondary"
                aria-busy="true"
                aria-label={t("Loading reviews")}
              />
            ) : (
              <ReviewsCarousel reviews={reviews.data ?? []} />
            )}
          </HomeSection>
        );
      default:
        return null;
    }
  };
  return (
    <>
      <Hero />
      {!content.hero.enabled && (
        <h1 className="sr-only">
          {t("eraTraveller — Tours, Holidays & Flight Ticketing")}
        </h1>
      )}
      <DiscoveryBar />
      <JourneyFlightOverlay />
      {content.sections
        .filter((section) => section.enabled)
        .map((section) => (
          <Fragment key={section.id}>{renderSection(section)}</Fragment>
        ))}
      <JourneyCTA />
    </>
  );
}

function QueryError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-border bg-white p-8 text-center">
      <p className="text-sm text-muted-foreground">{t(message)}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 text-sm font-semibold text-primary underline"
      >
        {t("Try again")}
      </button>
    </div>
  );
}
