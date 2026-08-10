import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Plane } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { DestinationsCarousel } from "@/sections/DestinationsCarousel";
import { GalleryGrid } from "@/sections/GalleryGrid";
import { Hero } from "@/sections/Hero";
import { PackagesExplorer } from "@/sections/PackagesExplorer";
import { ParallaxBanner } from "@/sections/ParallaxBanner";
import { ReviewsCarousel } from "@/sections/ReviewsCarousel";
import { WhyChooseUs } from "@/sections/WhyChooseUs";
import {
  destinationsService,
  galleryService,
  packagesService,
  reviewsService,
} from "@/services/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "eraTraveller — Turn Miles Into Memories" },
      {
        name: "description",
        content:
          "Handcrafted tour packages, holiday deals and reliable flight ticketing to Dubai, Maldives, Turkey, Europe and beyond. Get a free quote today.",
      },
      { property: "og:title", content: "eraTraveller — Turn Miles Into Memories." },
      {
        property: "og:description",
        content:
          "Discover unforgettable destinations, carefully designed tour packages, and seamless travel experiences.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  const packages = useQuery({ queryKey: ["packages"], queryFn: packagesService.list });
  const destinations = useQuery({ queryKey: ["destinations"], queryFn: destinationsService.list });
  const gallery = useQuery({ queryKey: ["gallery"], queryFn: galleryService.list });
  const reviews = useQuery({ queryKey: ["reviews"], queryFn: reviewsService.listApproved });

  // Show featured packages when available; otherwise show published packages so the homepage never appears empty.
  const publishedPackages = packages.data ?? [];
  const featured = publishedPackages.filter((p) => p.featured);
  const homePackages = featured.length > 0 ? featured : publishedPackages;

  return (
    <>
      <Hero />

      <Section
        eyebrow="Featured Packages"
        title="Trips our travellers book again and again"
        intro="Every package is priced per person, includes flights and transfers, and can be reshaped around your dates."
      >
        <PackagesExplorer packages={homePackages} loading={packages.isLoading} />
        <Reveal className="mt-10 flex justify-center">
          <Button asChild size="lg" variant="outline" className="rounded-full border-primary/25 px-7">
            <Link to="/tours">
              View all tour packages <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </Reveal>
      </Section>

      <Section
        eyebrow="Destinations"
        title="Where would you like to wake up?"
        className="bg-secondary/40"
      >
        <DestinationsCarousel destinations={destinations.data ?? []} />
      </Section>

      <Section eyebrow="Why Choose Us" title="A travel partner, not a booking form">
        <WhyChooseUs />
      </Section>

      <ParallaxBanner />

      <Section
        eyebrow="Ticketing"
        title="Your journey starts with the right ticket"
        intro="Domestic, international, group and multi-city fares handled by consultants who compare live availability for you."
        className="bg-secondary/40"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Flight Ticket Booking",
            "International Tickets",
            "Domestic Tickets",
            "Group Booking",
            "Corporate Tickets",
            "Return Tickets",
            "One Way Tickets",
            "Multi-City Travel",
          ].map((s, i) => (
            <Reveal key={s} delay={(i % 4) * 70}>
              <div className="flex h-full items-center gap-3 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-soft">
                <Plane className="size-5 shrink-0 text-accent" />
                <span className="text-sm font-semibold">{s}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8">
          <Button asChild className="h-12 brand-gradient px-7 text-primary-foreground">
            <Link to="/ticketing">Request a ticket</Link>
          </Button>
        </Reveal>
      </Section>

      <Section eyebrow="Gallery" title="Moments from the road">
        <GalleryGrid images={(gallery.data ?? []).slice(0, 6)} showFilters={false} />
        <Reveal className="mt-8">
          <Button asChild variant="outline" className="rounded-full border-primary/25">
            <Link to="/gallery">Open full gallery</Link>
          </Button>
        </Reveal>
      </Section>

      <Section
        eyebrow="Happy Clients"
        title="What our happy travelers say"
        className="bg-secondary/40"
      >
        <ReviewsCarousel reviews={reviews.data ?? []} />
        <Reveal className="mt-8">
          <Button asChild className="h-12 brand-gradient px-7 text-primary-foreground">
            <Link to="/reviews" hash="share">
              Share Your Experience
            </Link>
          </Button>
        </Reveal>
      </Section>

      <section className="section-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="overflow-hidden rounded-[2rem] brand-gradient px-6 py-14 text-center text-primary-foreground sm:px-12">
            <h2 className="font-display text-3xl font-extrabold sm:text-5xl">
              Tell us where you want to go
            </h2>
            <p className="mx-auto mt-4 max-w-xl opacity-85">
              Send us your dates and budget — we'll come back with a tailored itinerary and a clear
              quotation within 24 hours.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-13 rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent"
              >
                <Link to="/contact">Get a Quote</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-13 rounded-full border-current/40 bg-transparent px-7 text-primary-foreground hover:bg-primary-foreground/12 hover:text-primary-foreground"
              >
                <a href={`tel:${siteConfig.contact.phone}`}>Call {siteConfig.contact.phone}</a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
