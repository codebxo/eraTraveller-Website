import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useRef } from "react";
import type { Review } from "@/types";
import { formatDate } from "@/utils/format";

export function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * 380, behavior: "smooth" });

  return (
    <div>
      <div className="mb-8 flex justify-end gap-2">
        <button type="button" aria-label="Previous reviews" onClick={() => scrollBy(-1)} className="grid size-11 place-items-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-secondary">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" aria-label="Next reviews" onClick={() => scrollBy(1)} className="grid size-11 place-items-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-secondary">
          <ChevronRight className="size-5" />
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/70 p-10 text-center text-sm text-muted-foreground">
          No approved reviews yet. Be the first to share your experience.
        </div>
      ) : (
        <div ref={scroller} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
          {reviews.map((r) => (
            <article key={r.id} className="flex w-[300px] shrink-0 snap-start flex-col rounded-3xl border border-border bg-card p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift sm:w-[360px]">
              <Quote className="size-7 text-accent/40" />
              <div className="mt-3 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={i < r.rating ? "size-4 fill-accent text-accent" : "size-4 text-muted"} />
                ))}
              </div>
              <p className="mt-3 flex-1 text-sm/relaxed text-muted-foreground">"{r.text}"</p>
              <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                {r.profilePhoto ? (
                  <img src={r.profilePhoto} alt={`${r.name} profile`} loading="lazy" className="size-12 shrink-0 rounded-full object-cover ring-2 ring-secondary" />
                ) : (
                  <div className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">{r.name.charAt(0).toUpperCase()}</div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{r.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{r.destination} • {formatDate(r.travelDate)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
