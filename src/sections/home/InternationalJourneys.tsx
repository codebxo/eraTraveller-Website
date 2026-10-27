import { useLanguage } from "@/i18n/LanguageProvider";
import { useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { Reveal } from "@/components/Reveal";
import { useJourneyMotion } from "@/hooks/useJourneyMotion";
import { JourneyPhotoCard } from "./JourneyPhotoCard";
import type { TourPackage } from "@/types";

export function InternationalJourneys({
  eyebrow,
  title,
  description,
  packages,
  loading,
  error,
  onRetry,
  region = "international",
}: {
  eyebrow: string;
  title: string;
  description: string;
  packages: TourPackage[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  region?: "international" | "kerala";
}) {
  const { t } = useLanguage();

  const [paused, setPaused] = useState(false);
  const collage = region === "kerala";
  const section = useRef<HTMLElement>(null);
  const visiblePackages = packages.slice(0, 4);
  const revision = loading
    ? "loading"
    : error
      ? "error"
      : visiblePackages.map((pkg) => pkg.id).join("|");
  const { active, reducedMotion } = useJourneyMotion(section, revision);
  return (
    <section
      ref={section}
      id={collage ? "kerala-packages" : "international-packages"}
      className={`international-journeys scroll-mt-32 ${collage ? "kerala-journeys" : ""}`}
      style={
        collage && visiblePackages[0]?.images[0]
          ? ({
              "--journey-background-image": `url(${JSON.stringify(visiblePackages[0].images[0])})`,
            } as CSSProperties)
          : undefined
      }
      data-motion-active={active}
      data-reduced-motion={reducedMotion}
      data-card-motion-paused={paused}
    >
      <div className="travel-container relative z-1">
        <header className="journey-heading mx-auto text-center">
          <Reveal as="p" variant="fade" className="journey-eyebrow">
            {t(eyebrow)}
          </Reveal>
          <AnimatedHeading
            text={title}
            className="journey-title mt-5 font-display font-bold"
          />
          <Reveal
            as="p"
            variant="fade"
            delay={130}
            className="journey-intro mx-auto mt-6"
          >
            {t(description)}
          </Reveal>
          {!reducedMotion && visiblePackages.length > 0 && (
            <button
              type="button"
              className="journey-motion-toggle"
              aria-pressed={paused}
              aria-label={t(
                `${paused ? "Play" : "Pause"} ${region} card motion`,
              )}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={12} /> : <Pause size={12} />}
              {t(paused ? "Play card motion" : "Pause card motion")}
            </button>
          )}
        </header>
        {error ? (
          <div role="alert" className="journey-message">
            <p>{t("We couldn't load these journeys.")}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 underline underline-offset-4"
            >
              {t("Try again")}
            </button>
          </div>
        ) : loading ? (
          <div
            className="journey-board"
            aria-busy="true"
            aria-label={t(`Loading ${title}`)}
          >
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="journey-loading aspect-[4/5] animate-pulse rounded-xl bg-white/10"
              />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="journey-message">
            <MapPin className="mx-auto size-7 text-white/70" />
            <h3 className="mt-4 font-display text-2xl font-semibold">
              {t("A world of possibilities.")}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/70">
              {t(
                "Tell us where you've always wanted to go. We'll shape a journey around you.",
              )}
            </p>
            <Link
              to="/contact"
              className="travel-button mt-6 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary"
            >
              {t("Plan a tailor-made trip ")}
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="journey-board">
            {visiblePackages.map((pkg, index) => (
              <article
                key={pkg.id}
                data-journey-card
                className="journey-card-shell"
                style={
                  {
                    "--resting-turn": `${[-4.5, 3.5, 4, -3.5][index % 4]}deg`,
                  } as CSSProperties
                }
              >
                <div className="journey-card-motion">
                  <JourneyPhotoCard pkg={pkg} collage={collage} />
                </div>
              </article>
            ))}
          </div>
        )}
        <Reveal variant="fade" className="journey-explore text-center">
          <Link
            to="/tours"
            search={{ region }}
            className="travel-button inline-flex min-h-12 items-center gap-3 rounded-full border border-white/40 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/15"
          >
            {t(
              collage
                ? "Explore all Kerala journeys"
                : "Explore all international journeys",
            )}{" "}
            <ArrowUpRight size={17} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
