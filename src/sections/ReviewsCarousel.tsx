import { Pause, Play, Quote, Star } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/Reveal";
import { useMotionActivity } from "@/hooks/useMotionActivity";
import type { Review } from "@/types";
import { formatDate } from "@/utils/format";

export function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { active, reducedMotion } = useMotionActivity(ref);
  const [paused, setPaused] = useState(false);
  const canLoop = reviews.length > 1 && !reducedMotion;
  // Each half must be wider than the viewport so short review lists never
  // expose an empty gap at the loop seam. Extra copies stay inaccessible.
  const loopReviews = canLoop
    ? Array.from(
        { length: Math.ceil(5 / reviews.length) },
        () => reviews,
      ).flat()
    : reviews;

  return (
    <div ref={ref}>
      {reviews.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/70 p-10 text-center text-sm text-muted-foreground">
          No approved reviews yet. Be the first to share your experience.
        </div>
      ) : (
        <Reveal variant="fade">
          {canLoop && (
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-pressed={paused}
                aria-label={`${paused ? "Play" : "Pause"} automatic review scrolling`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? "Play stories" : "Pause stories"}
              </button>
            </div>
          )}
          <div
            className="review-marquee"
            data-loop={canLoop}
            data-moving={active && !paused}
            aria-label="Traveller reviews"
            role="region"
            tabIndex={0}
          >
            <div
              className="review-marquee-track"
              style={
                {
                  "--review-duration": `${Math.max(36, loopReviews.length * 13)}s`,
                } as CSSProperties
              }
            >
              <div className="review-marquee-group" role="list">
                {loopReviews.map((review, index) => (
                  <ReviewCard
                    key={`${review.id}-${index}`}
                    review={review}
                    duplicate={index >= reviews.length}
                  />
                ))}
              </div>
              {canLoop && (
                <div
                  className="review-marquee-group review-marquee-copy"
                  aria-hidden="true"
                  inert
                >
                  {loopReviews.map((review, index) => (
                    <ReviewCard
                      key={`${review.id}-${index}`}
                      review={review}
                      duplicate
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      )}
    </div>
  );
}

function ReviewCard({
  review: r,
  duplicate = false,
}: {
  review: Review;
  duplicate?: boolean;
}) {
  return (
    <article
      role={duplicate ? undefined : "listitem"}
      aria-hidden={duplicate || undefined}
      inert={duplicate || undefined}
      className="review-card flex w-[300px] shrink-0 flex-col rounded-3xl border border-border bg-card p-6 shadow-soft sm:w-[360px]"
    >
      <Quote className="size-7 text-accent/40" aria-hidden="true" />
      <div
        className="mt-3 flex gap-0.5"
        role="img"
        aria-label={`${r.rating} out of 5 stars`}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            aria-hidden="true"
            className={
              i < r.rating
                ? "size-4 fill-accent text-accent"
                : "size-4 text-muted"
            }
          />
        ))}
      </div>
      <p className="mt-3 flex-1 text-sm/relaxed text-muted-foreground">
        “{r.text}”
      </p>
      <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        {r.profilePhoto ? (
          <img
            src={r.profilePhoto}
            alt={`${r.name} profile`}
            loading="lazy"
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full object-cover ring-2 ring-secondary"
          />
        ) : (
          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">
            {r.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="font-semibold">{r.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {r.destination} • {formatDate(r.travelDate)}
          </p>
        </div>
      </div>
    </article>
  );
}
