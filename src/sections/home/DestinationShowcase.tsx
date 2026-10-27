import { useLanguage } from "@/i18n/LanguageProvider";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types";

export function DestinationShowcase({
  destinations,
  loading,
  error,
  onRetry,
}: {
  destinations: Destination[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  const { t } = useLanguage();

  const [active, setActive] = useState(0);
  if (loading)
    return (
      <div
        className="h-[410px] animate-pulse rounded-3xl bg-secondary"
        aria-label={t("Loading destinations")}
        aria-busy="true"
      />
    );
  if (error)
    return (
      <div className="rounded-3xl border p-8 text-center">
        <p className="text-sm text-muted-foreground">
          {t("We couldn't load the destinations.")}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 font-semibold text-primary underline"
        >
          {t("Try again")}
        </button>
      </div>
    );
  if (!destinations.length)
    return (
      <div className="rounded-3xl bg-secondary/50 p-10 text-center">
        <p className="text-muted-foreground">
          {t("Have somewhere in mind? Let's make it happen.")}
        </p>
        <Link
          to="/contact"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          {t("Talk to a travel consultant ")}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  return (
    <Reveal variant="scale">
      <div
        className="destination-showcase"
        onPointerLeave={(event) => {
          if (!event.currentTarget.contains(document.activeElement))
            setActive(0);
        }}
      >
        {destinations.slice(0, 6).map((destination, index) => (
          <Link
            key={destination.id}
            to="/tours"
            search={{ destination: destination.name }}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setActive(index);
            }}
            onFocus={() => setActive(index)}
            className={cn(
              "destination-panel group",
              index === active && "is-active",
            )}
          >
            <img
              src={destination.image}
              alt={t(`${destination.name}, ${destination.country}`)}
              loading="lazy"
              width={900}
              height={1000}
              className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-linear-to-t from-primary-deep/95 via-primary-deep/15 to-transparent" />
            <span className="destination-panel-arrow absolute top-5 end-5 grid size-10 place-items-center rounded-full border border-white/50 text-white">
              <ArrowUpRight size={18} />
            </span>
            <div className="destination-panel-content">
              <span className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-widest text-white/80 uppercase">
                <MapPin size={12} />
                {t(destination.country)}
              </span>
              <h3 className="text-2xl font-semibold text-white sm:text-3xl">
                {t(destination.name)}
              </h3>
              <span className="destination-panel-description mt-3 block text-sm leading-6 text-white/80">
                {t(destination.blurb)}
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-white">
                {t("Explore destination ")}
                <ArrowUpRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Reveal>
  );
}
