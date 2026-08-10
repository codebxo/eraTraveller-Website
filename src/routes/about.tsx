import { createFileRoute } from "@tanstack/react-router";
import { Counter } from "@/components/Counter";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { siteConfig } from "@/config/site";
import parallax from "@/assets/parallax.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About eraTraveller — Our Travel Company" },
      {
        name: "description",
        content:
          "Who we are: a licensed tours and travels company building tailored itineraries, reliable ticketing and honest pricing for travellers across the region.",
      },
      { property: "og:title", content: "About eraTraveller" },
      { property: "og:description", content: "A travel partner, not a booking form." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Us"
        title="A travel partner, not a booking form"
        intro="We design trips the way we'd want ours designed — realistic pacing, hotels we've slept in, and a consultant who stays reachable while you're away."
      />

      <div className="section-y">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <img
              src={parallax}
              alt="Traveller looking out over a valley of clouds"
              loading="lazy"
              width={1920}
              height={1080}
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
            />
          </Reveal>
          <Reveal delay={120} className="space-y-5 text-base/relaxed text-muted-foreground">
            <p>
              {siteConfig.name} started with a simple frustration: travel should not feel like
              paperwork. We built a small team of consultants who each own their destinations —
              they've walked the itineraries, negotiated with the hotels and know which day trips
              are worth the early alarm.
            </p>
            <p>
              Today we handle everything from a two-night desert weekend to nine-day multi-country
              rail journeys, plus the flight ticketing that holds it all together. Group,
              honeymoon, family or corporate — the process is the same: you tell us the shape of
              the trip, we handle the rest.
            </p>
            <p>
              No inflated "was" prices, no hidden supplements at the airport. Just a clear
              quotation and a phone number that gets answered.
            </p>
          </Reveal>
        </div>
      </div>

      <section className="section-y bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4">
          {siteConfig.stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-4xl font-extrabold text-accent sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
