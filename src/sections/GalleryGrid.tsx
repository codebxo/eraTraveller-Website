import { X } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import type { GalleryCategory, GalleryImage } from "@/types";

const categories: (GalleryCategory | "All")[] = [
  "All",
  "Tours",
  "Destinations",
  "Hotels",
  "Groups",
  "Events",
  "Customer Moments",
];

export function GalleryGrid({
  images,
  showFilters = true,
}: {
  images: GalleryImage[];
  showFilters?: boolean;
}) {
  const [category, setCategory] = useState<GalleryCategory | "All">("All");
  const [active, setActive] = useState<GalleryImage | null>(null);

  const visible = category === "All" ? images : images.filter((i) => i.category === category);

  return (
    <div>
      {showFilters && (
        <div className="no-scrollbar mb-8 -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                category === c
                  ? "border-transparent brand-gradient text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-primary",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {visible.map((image, i) => (
          <Reveal key={image.id} delay={(i % 3) * 70} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setActive(image)}
              className={cn(
                "group relative block w-full overflow-hidden rounded-3xl shadow-soft",
                i % 5 === 0 ? "aspect-[4/5]" : i % 3 === 0 ? "aspect-square" : "aspect-[4/3]",
              )}
            >
              <img
                src={image.image}
                alt={`${image.title} — ${image.destination}`}
                loading="lazy"
                width={1024}
                height={1024}
                className="size-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
              />
              <span className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-primary-deep/85 to-transparent p-5 text-left text-primary-foreground opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span className="font-display text-lg font-bold">{image.title}</span>
                <span className="text-sm opacity-80">
                  {image.destination} • {image.category}
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-primary-deep/90 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
        >
          <button
            type="button"
            aria-label="Close image"
            className="absolute top-5 right-5 grid size-11 place-items-center rounded-full glass-dark text-primary-foreground"
            onClick={() => setActive(null)}
          >
            <X className="size-5" />
          </button>
          <figure className="max-h-full w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={active.image}
              alt={active.title}
              className="max-h-[75vh] w-full rounded-3xl object-contain"
            />
            <figcaption className="mt-4 text-center text-primary-foreground">
              <p className="font-display text-xl font-bold">{active.title}</p>
              <p className="mt-1 text-sm opacity-75">
                {active.destination} • {active.category} — {active.description}
              </p>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
