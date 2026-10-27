import { useLanguage } from "@/i18n/LanguageProvider";
import { completePageHead } from "@/lib/seo";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  HeartHandshake,
  Map,
  MessageCircle,
  Camera,
} from "lucide-react";
import { PageHeader } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { ParallaxImage } from "@/components/ParallaxImage";
import { useSiteContent } from "@/hooks/useSiteContent";
import { WhyChooseUs } from "@/sections/WhyChooseUs";
import { img } from "@/data/images";

export const Route = createFileRoute("/about")({
  head: () =>
    completePageHead({
      meta: [
        { title: "About eraTraveller — Our Travel Company" },
        {
          name: "description",
          content:
            "Meet eraTraveller, your travel team for tailored journeys, holiday packages and flight ticketing.",
        },
        { property: "og:title", content: "About eraTraveller" },
        { property: "og:url", content: "https://www.eratraveller.com/about" },
      ],
      links: [{ rel: "canonical", href: "https://www.eratraveller.com/about" }],
    }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const about = content.about;
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title={t(about.title)}
        intro="A thoughtful itinerary. A helpful conversation. A travel partner who takes care of the details."
      />
      <section className="section-y">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
          <Reveal variant="left" className="relative pb-12 pe-10 sm:pe-16">
            <ParallaxImage
              src={about.image || img.parallax}
              alt={t("A traveller enjoying a mountain landscape")}
              width={1000}
              height={1200}
              className="aspect-[4/5] w-full rounded-[2rem]"
            />
            <img
              src={img.maldives}
              alt={t("A quiet island escape")}
              loading="lazy"
              width={500}
              height={600}
              className="absolute end-0 bottom-0 aspect-[4/5] w-[43%] rounded-[1.5rem] border-6 border-background object-cover"
            />
            <span className="absolute bottom-16 start-5 inline-flex max-w-[56%] items-center gap-3 rounded-2xl bg-card px-4 py-4 text-primary shadow-lift">
              <HeartHandshake className="size-7 shrink-0 text-accent" />
              <span className="text-sm font-bold leading-snug">
                {t("Your journey.")}
                <br />
                {t("Our care.")}
              </span>
            </span>
          </Reveal>
          <Reveal variant="right" delay={100}>
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t(about.eyebrow)}
            </p>
            <AnimatedHeading
              text="Good journeys begin with good people."
              className="mt-4 font-display text-3xl leading-tight font-bold tracking-tight text-primary-deep sm:text-4xl"
            />
            <div className="mt-6 space-y-4 text-sm/relaxed text-muted-foreground sm:text-base/relaxed">
              {about.paragraphs.map((paragraph, i) => (
                <p key={i}>{t(paragraph)}</p>
              ))}
            </div>
            <Link
              to="/contact"
              className="brand-gradient mt-8 inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-xs font-semibold text-primary-foreground transition hover:brightness-110"
            >
              {t("Let's plan your next chapter ")}
              <ArrowUpRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="section-y bg-secondary/35">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-10 max-w-xl text-center">
            <p className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">
              {t("Thoughtful from the start")}
            </p>
            <AnimatedHeading
              text="A little easier. A lot more memorable."
              className="mt-3 font-display text-3xl font-bold tracking-tight text-primary-deep sm:text-4xl"
            />
          </div>
          <WhyChooseUs />
        </div>
      </section>
      <section className="section-y">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: MessageCircle,
                step: "01",
                title: "Start with a conversation",
                text: "Tell us about your dates, favourite places and the way you like to travel.",
              },
              {
                icon: Map,
                step: "02",
                title: "Shape your journey",
                text: "Explore an itinerary and quotation tailored to your plans, with room to make it your own.",
              },
              {
                icon: Camera,
                step: "03",
                title: "Go make some memories",
                text: "With your arrangements in place, look forward to the little moments along the way.",
              },
            ].map(({ icon: Icon, step, title, text }, index) => (
              <Reveal variant="scale" delay={index * 100} key={step}>
                <div className="h-full rounded-3xl border border-border p-7">
                  <div className="flex items-center justify-between">
                    <Icon className="size-6 text-accent" />
                    <span className="font-display text-3xl font-bold text-primary/10">
                      {t(step)}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-lg font-bold text-primary">
                    {t(title)}
                  </h3>
                  <p className="mt-3 text-sm/relaxed text-muted-foreground">
                    {t(text)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
