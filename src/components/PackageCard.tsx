import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TourPackage } from "@/types";
import { formatPrice } from "@/utils/format";

export function PackageCard({ pkg }: { pkg: TourPackage }) {
  const price = pkg.discountPrice ?? pkg.price;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={pkg.images[0]}
          alt={`${pkg.title} — ${pkg.destination}`}
          loading="lazy"
          width={1024}
          height={768}
          className="size-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-t from-primary-deep/70 via-primary-deep/10 to-transparent" />
        <span className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
          {pkg.categories[0]}
        </span>
        <span className="absolute top-4 right-4 flex items-center gap-1 rounded-full glass-dark px-2.5 py-1 text-xs font-semibold text-primary-foreground">
          <Star className="size-3 fill-current" /> {pkg.rating}
        </span>
        <div className="absolute right-4 bottom-4 left-4 flex items-center gap-1.5 text-primary-foreground">
          <MapPin className="size-4" />
          <span className="text-sm font-medium">
            {pkg.destination}, {pkg.country}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg leading-snug font-bold">{pkg.title}</h3>
          <div className="shrink-0 text-right">
            <p className="text-xs text-muted-foreground">from</p>
            <p className="font-display text-lg font-bold text-accent">{formatPrice(price)}</p>
          </div>
        </div>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="size-3.5" />
          {pkg.days} Days / {pkg.nights} Nights
        </p>

        <p className="mt-3 line-clamp-2 text-sm/relaxed text-muted-foreground">
          {pkg.shortDescription}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {pkg.highlights.slice(0, 3).map((h) => (
            <li
              key={h}
              className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground"
            >
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex gap-2 pt-1">
          <Button
            asChild
            className="flex-1 brand-gradient text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Link to="/tours/$slug" params={{ slug: pkg.slug }}>
              View Package
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1 border-primary/25 hover:bg-secondary">
            <Link to="/tours/$slug" params={{ slug: pkg.slug }} hash="enquire">
              Enquire Now
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
