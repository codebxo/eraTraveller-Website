import { useLanguage } from "@/i18n/LanguageProvider";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { Counter } from "@/components/Counter";
import { Reveal } from "@/components/Reveal";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { ParallaxImage } from "@/components/ParallaxImage";
import type { ContentSection } from "@/config/content";
import { useSiteContent } from "@/hooks/useSiteContent";

export function AboutPreview({ section }: { section: ContentSection }) {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  return (
    <section id="about" className="home-section scroll-mt-32">
      <div className="travel-container">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <Reveal variant="left" className="relative pb-7 ps-0 sm:ps-5">
            <div className="absolute -end-3 bottom-0 start-12 top-12 rounded-[2rem] bg-secondary sm:end-0" />
            <ParallaxImage
              src={content.about.image}
              alt={t("Find a new perspective with eraTraveller")}
              width={1000}
              height={1100}
              className="relative aspect-square w-full rounded-[2rem] sm:aspect-[5/4]"
            />
            <div className="absolute bottom-0 end-4 max-w-[230px] rounded-2xl brand-gradient px-6 py-5 text-white shadow-lift sm:end-8">
              <p className="text-xs leading-5 text-white/65">
                {t("Places to discover.")}
                <br />
                {t("People to meet.")}
              </p>
              <p className="mt-2 font-display text-lg font-semibold">
                {t("Memories to keep.")}
              </p>
            </div>
          </Reveal>
          <div>
            <p className="section-eyebrow">{t(section.eyebrow)}</p>
            <AnimatedHeading
              text={section.title}
              className="mt-4 text-3xl font-semibold leading-tight sm:text-[2.65rem]"
            />
            <Reveal
              as="p"
              variant="fade"
              delay={100}
              className="mt-5 text-base leading-7 text-muted-foreground"
            >
              {t(section.description)}
            </Reveal>
            <Reveal
              as="p"
              variant="fade"
              delay={160}
              className="mt-4 text-sm leading-8 text-muted-foreground"
            >
              {t(content.about.paragraphs[0])}
            </Reveal>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                "Itineraries around you",
                "A personal point of contact",
                "Clear travel quotations",
                "From first idea to take-off",
              ].map((item, index) => (
                <Reveal
                  as="span"
                  variant="right"
                  delay={index * 70}
                  key={item}
                  className="flex items-center gap-2.5 text-xs font-semibold"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                    <Check size={13} />
                  </span>
                  {t(item)}
                </Reveal>
              ))}
            </div>
            <Link
              to="/about"
              className="travel-button brand-gradient mt-8 inline-flex h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold text-white transition hover:brightness-110"
            >
              {t("A little more about us ")}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 rounded-[1.5rem] border border-border/60 bg-secondary/35 px-5 py-9 text-center sm:mt-20 md:grid-cols-4 md:divide-x md:divide-border">
          {content.stats.map((stat, index) => (
            <Reveal key={stat.label} variant="scale" delay={index * 90}>
              <p className="brand-text font-display text-3xl font-semibold sm:text-4xl">
                <Counter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-[11px] font-medium tracking-wide text-muted-foreground">
                {t(stat.label)}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
