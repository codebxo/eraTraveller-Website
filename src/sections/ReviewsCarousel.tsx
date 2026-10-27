import { useLanguage } from "@/i18n/LanguageProvider";
import { MapPin, Pause, Play, Star } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/Reveal";
import { useMotionActivity } from "@/hooks/useMotionActivity";
import type { Review } from "@/types";
import { formatDate } from "@/utils/format";

export function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const { t } = useLanguage();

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
          {t("No approved reviews yet. Be the first to share your experience.")}
        </div>
      ) : (
        <Reveal variant="fade">
          {canLoop && (
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-pressed={paused}
                aria-label={t(
                  `${paused ? "Play" : "Pause"} automatic review scrolling`,
                )}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {t(paused ? "Play stories" : "Pause stories")}
              </button>
            </div>
          )}
          <div
            className="review-marquee"
            data-loop={canLoop}
            data-moving={active && !paused}
            aria-label={t("Traveller reviews")}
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
  const { t } = useLanguage();

  return (
    <article
      role={duplicate ? undefined : "listitem"}
      aria-hidden={duplicate || undefined}
      inert={duplicate || undefined}
      className="review-card flex w-[min(88vw,420px)] shrink-0 flex-col rounded-3xl border border-border bg-card p-6 shadow-soft sm:w-[420px] sm:p-7 lg:w-[440px]"
    >
      <div className="flex items-center gap-3">
        {r.profilePhoto ? (
          <img
            src={r.profilePhoto}
            alt={t(`${r.name} profile`)}
            loading="lazy"
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full object-cover ring-2 ring-secondary"
          />
        ) : (
          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary font-semibold text-primary">
            {t(r.name.charAt(0).toUpperCase())}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-bold text-foreground">
            {t(r.name)}
          </p>
          <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
            {r.destination ? (
              <MapPin className="size-3 shrink-0 text-accent" />
            ) : null}
            {t(r.destination || "eraTraveller guest")}
          </p>
        </div>
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-border/60"
          aria-label={t("Google review")}
        >
          <GoogleMark />
        </span>
      </div>
      {r.featured && (
        <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
          <Star className="size-3 fill-accent text-accent" />
          {t("Featured story")}
        </span>
      )}
      <p className="review-card-quote mt-5 flex-1 text-base leading-7 text-foreground/80">
        “{t(r.text)}”
      </p>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div
          className="flex gap-0.5"
          role="img"
          aria-label={t(`${r.rating} out of 5 stars`)}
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
        <time className="text-xs font-medium text-muted-foreground">
          {t(formatDate(r.travelDate))}
        </time>
      </div>
    </article>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.75 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.94-6.16-4.55H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 6.32 9.14 4.38 12 4.38Z"
      />
    </svg>
  );
}
