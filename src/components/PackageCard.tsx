import { useLanguage } from "@/i18n/LanguageProvider";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, MapPin, Star } from "lucide-react";
import type { TourPackage } from "@/types";
import { formatPrice } from "@/utils/format";

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  const { t } = useLanguage();

  const price = pkg.discountPrice ?? pkg.price;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-border/70 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/20 hover:shadow-lift">
      <Link
        to="/tours/$slug"
        params={{ slug: pkg.slug }}
        className="relative block aspect-[4/3] overflow-hidden bg-secondary"
        aria-label={t(`Explore ${pkg.title}`)}
      >
        <img
          src={pkg.images[0]}
          alt={t(`${pkg.destination}, ${pkg.country}`)}
          loading="lazy"
          width={900}
          height={675}
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-primary-deep/65 via-transparent to-transparent" />
        <span className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-primary shadow-sm">
          <Clock3 className="size-3" />
          {t(
            pkg.nights === 0
              ? "Day experience"
              : `${pkg.days} days · ${pkg.nights} nights`,
          )}
        </span>
        {pkg.discountPrice != null && pkg.discountPrice < pkg.price && (
          <span className="absolute top-4 end-4 rounded-full bg-accent px-3 py-1.5 text-[11px] font-semibold text-accent-foreground">
            {t("Special offer")}
          </span>
        )}
        <span className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 text-xs font-medium text-white">
          <MapPin className="size-3.5" />
          {t(pkg.destination)}
        </span>
        <span className="absolute end-4 bottom-4 grid size-9 place-items-center rounded-full border border-white/40 text-white transition duration-300 group-hover:bg-white group-hover:text-primary">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-bold tracking-[0.15em] text-accent uppercase">
            {t(pkg.categories[0] ?? "Curated escape")}
          </p>
          <div className="flex items-center gap-2">
            {pkg.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-1 text-[10px] font-semibold text-primary">
                <Star className="size-3 fill-accent text-accent" />
                {t("Featured")}
              </span>
            )}
            {pkg.rating > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <Star className="size-3.5 fill-accent text-accent" />
                {t(pkg.rating.toFixed(1))}
              </span>
            )}
          </div>
        </div>
        <h3 className="font-display text-lg leading-snug font-bold tracking-tight text-primary-deep">
          <Link
            to="/tours/$slug"
            params={{ slug: pkg.slug }}
            className="transition-colors hover:text-accent"
          >
            {t(pkg.title)}
          </Link>
        </h3>
        <p className="mt-2 mb-5 line-clamp-2 text-sm/relaxed text-muted-foreground">
          {t(pkg.shortDescription)}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-border/70 pt-4">
          <div>
            <p className="mb-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {t("Starting from")}
            </p>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-primary">
                {t(formatPrice(price))}
              </span>
              {pkg.discountPrice != null && (
                <span className="text-xs text-muted-foreground line-through">
                  {t(formatPrice(pkg.price))}
                </span>
              )}
            </div>
          </div>
          <Link
            to="/tours/$slug"
            params={{ slug: pkg.slug }}
            className="travel-button brand-gradient inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2.5 text-[11px] font-semibold text-primary-foreground transition hover:brightness-110"
          >
            {t("View trip ")}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
