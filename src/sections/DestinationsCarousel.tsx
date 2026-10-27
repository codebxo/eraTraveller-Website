import { useLanguage } from "@/i18n/LanguageProvider";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useRef } from "react";
import type { Destination } from "@/types";

export function DestinationsCarousel({
  destinations,
}: {
  destinations: Destination[];
}) {
  const { t, isRTL } = useLanguage();

  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) =>
    scroller.current?.scrollBy({
      left: dir * (isRTL ? -1 : 1) * 330,
      behavior: "smooth",
    });

  return (
    <div className="relative">
      <div className="mb-7 flex items-end justify-between gap-4">
        <p className="max-w-xl text-sm/relaxed text-muted-foreground">
          {t(
            "From familiar favourites to somewhere entirely new. Follow your curiosity.",
          )}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label={t("Previous destinations")}
            onClick={() => scrollBy(-1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-primary shadow-sm hover:bg-secondary"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            aria-label={t("Next destinations")}
            onClick={() => scrollBy(1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-primary shadow-sm hover:bg-secondary"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      {destinations.length === 0 ? (
        <div className="flex min-h-56 items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 text-center">
          <div>
            <MapPin className="mx-auto size-8 text-accent" />
            <h3 className="mt-3 font-display text-xl font-bold">
              {t("Destinations coming soon")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(
                "Our travel team is preparing new places to explore. Get in touch to plan a personalised journey.",
              )}
            </p>
          </div>
        </div>
      ) : (
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
        >
          {destinations.map((d) => (
            <Link
              key={d.id}
              to="/tours"
              search={{ destination: d.name }}
              className="group relative aspect-[4/5] w-[220px] shrink-0 snap-start overflow-hidden rounded-3xl bg-muted shadow-soft sm:w-[250px] lg:w-[270px]"
            >
              <img
                src={d.image}
                alt={t(`${d.name}, ${d.country}`)}
                loading="lazy"
                width={600}
                height={750}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-primary-deep/90 via-primary-deep/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-primary-foreground">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] opacity-75">
                  {t(d.country)}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold">
                  {t(d.name)}
                </h3>
                <p className="mt-1 text-sm opacity-80">
                  {d.packageCount}{" "}
                  {t(d.packageCount === 1 ? "package" : "packages")}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white opacity-100">
                  {t("Explore ")}
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
