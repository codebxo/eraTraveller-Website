import { useLanguage } from "@/i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { PackageCard } from "@/components/PackageCard";
import { Reveal } from "@/components/Reveal";
import { HomeSection } from "./HomeSection";
import { formatPrice } from "@/utils/format";
import type { TourPackage } from "@/types";
import { useRailAutoplay } from "@/hooks/useRailAutoplay";

export type PackageRegion = "saudi" | "international" | "kerala" | "day-tours";

export function PackageCollection({
  id,
  eyebrow,
  title,
  description,
  packages,
  region,
  loading,
  error,
  onRetry,
  portrait = false,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  packages: TourPackage[];
  region: PackageRegion;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  portrait?: boolean;
  className?: string;
}) {
  const { t, isRTL } = useLanguage();

  const track = useRef<HTMLDivElement>(null);
  const { paused, setPaused, reducedMotion } = useRailAutoplay(
    track,
    packages.length,
    !loading && !error,
  );
  const [position, setPosition] = useState({ prev: false, next: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setPosition({
        prev: Math.abs(el.scrollLeft) > 5,
        next: Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 5,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [packages.length, loading, error, isRTL]);
  const scroll = (direction: number) =>
    track.current?.scrollBy({
      left: direction * (isRTL ? -1 : 1) * track.current.clientWidth * 0.8,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });

  return (
    <HomeSection
      id={id}
      eyebrow={eyebrow}
      title={t(title)}
      description={description}
      {...(className ? { className } : {})}
      actions={
        <div className="flex items-center gap-4">
          <Link
            to="/tours"
            search={{ region }}
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("Explore all ")}
            <ArrowUpRight size={15} className="ms-1 inline" />
          </Link>
          <div className="flex gap-2">
            {packages.length > 1 &&
              (position.prev || position.next) &&
              !reducedMotion && (
                <button
                  type="button"
                  onClick={() => setPaused(!paused)}
                  aria-pressed={paused}
                  aria-label={t(
                    `${paused ? "Play" : "Pause"} ${title} automatic scrolling`,
                  )}
                  className="rail-button"
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              )}
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!position.prev}
              className="rail-button"
              aria-label={t(`Previous ${title}`)}
            >
              <ArrowLeft size={17} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!position.next}
              className="rail-button"
              aria-label={t(`Next ${title}`)}
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      }
    >
      {error ? (
        <div className="rounded-2xl border border-border bg-white p-8 text-center">
          <p className="text-muted-foreground">
            {t("We couldn't load these journeys.")}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 text-sm font-semibold text-primary underline"
          >
            {t("Try again")}
          </button>
        </div>
      ) : loading ? (
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          aria-busy="true"
          aria-label={t(`Loading ${title}`)}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[390px] animate-pulse rounded-3xl bg-secondary"
            />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white px-6 py-12 text-center">
          <MapPin size={25} className="mx-auto text-accent" />
          <h3 className="mt-4 text-lg font-semibold">
            {t("Your next journey can start here.")}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("Let our team put together an itinerary around you.")}
          </p>
          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            {t("Plan a tailor-made trip ")}
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div
          ref={track}
          className="travel-rail"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-live="off"
          aria-label={t(title)}
        >
          {packages.map((pkg, index) => (
            <Reveal
              key={pkg.id}
              delay={(index % 4) * 70}
              variant="scale"
              className="h-full min-w-0 snap-start"
            >
              {portrait ? (
                <PortraitPackage pkg={pkg} />
              ) : (
                <PackageCard pkg={pkg} />
              )}
            </Reveal>
          ))}
        </div>
      )}
    </HomeSection>
  );
}

function PortraitPackage({ pkg }: { pkg: TourPackage }) {
  const { t } = useLanguage();

  return (
    <Link
      to="/tours/$slug"
      params={{ slug: pkg.slug }}
      className="portrait-package group relative flex min-h-[400px] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-primary-deep text-white sm:min-h-[430px]"
    >
      <img
        src={pkg.images[0]}
        alt={t(pkg.title)}
        loading="lazy"
        width={640}
        height={880}
        className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-primary-deep/95 via-primary-deep/15 to-primary-deep/10" />
      <span className="absolute top-5 start-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-primary">
        <Clock3 size={12} />
        {t(
          pkg.days <= 1
            ? "Day experience"
            : `${pkg.days} days · ${pkg.nights} nights`,
        )}
      </span>
      <div className="portrait-package-copy relative p-6">
        <span className="inline-flex items-center gap-1.5 text-xs text-white/75">
          <MapPin size={12} />
          {t(pkg.destination)}
        </span>
        <h3 className="mt-2 text-xl font-semibold leading-snug">
          {t(pkg.title)}
        </h3>
        <span className="mt-5 flex items-end justify-between gap-3 border-t border-white/20 pt-4">
          <span>
            <span className="block text-[10px] tracking-wider text-white/65 uppercase">
              {t("Starting from")}
            </span>
            <span className="mt-1 block text-lg font-semibold">
              {t(formatPrice(pkg.discountPrice ?? pkg.price))}
            </span>
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-transform group-hover:-rotate-45">
            <ArrowUpRight size={19} />
          </span>
        </span>
      </div>
    </Link>
  );
}
