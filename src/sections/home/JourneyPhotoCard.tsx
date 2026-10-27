import { useLanguage } from "@/i18n/LanguageProvider";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, Rotate3D, X } from "lucide-react";
import { formatPrice } from "@/utils/format";
import type { TourPackage } from "@/types";

export function JourneyPhotoCard({
  pkg,
  collage = false,
}: {
  pkg: TourPackage;
  collage?: boolean;
}) {
  const { t } = useLanguage();

  const [opened, setOpened] = useState(false);
  const [hovered, setHovered] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const backId = `journey-details-${useId().replace(/:/g, "")}`;
  const flipped = opened || hovered;
  useEffect(() => {
    if (opened) closeButton.current?.focus({ preventScroll: true });
  }, [opened]);
  const close = () => {
    setOpened(false);
    setHovered(false);
    requestAnimationFrame(() => front.current?.focus({ preventScroll: true }));
  };
  return (
    <div className="journey-card-float">
      <div
        ref={wrapper}
        className="journey-polaroid"
        data-flipped={flipped}
        onPointerEnter={(event) => {
          if (
            event.pointerType === "mouse" &&
            window.matchMedia("(hover: hover)").matches &&
            !wrapper.current?.contains(document.activeElement)
          )
            setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setOpened(false);
            setHovered(false);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && flipped) {
            event.preventDefault();
            close();
          }
        }}
      >
        <div className="journey-flip-inner">
          <button
            ref={front}
            type="button"
            className="journey-front"
            aria-label={t(`Show details for ${pkg.title}`)}
            aria-expanded={flipped}
            aria-controls={backId}
            aria-hidden={flipped}
            inert={flipped}
            tabIndex={flipped ? -1 : 0}
            onClick={() => setOpened(true)}
          >
            {!collage && <span className="journey-pin" aria-hidden="true" />}
            <span className="journey-photo relative block overflow-hidden">
              <img
                src={pkg.images[0]}
                alt={t(`${pkg.destination}, ${pkg.country}`)}
                loading="lazy"
                width={900}
                height={720}
                className="size-full object-cover"
              />
            </span>
            {collage && (
              <span className="journey-destination-tag">
                {t(pkg.destination.split(",")[0])}
              </span>
            )}
            <span className="journey-front-caption mt-5 block font-display text-xl font-semibold leading-snug text-primary-deep">
              {t(pkg.destination)}
            </span>
            <span className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent">
              <Clock3 size={12} />
              {t(`${pkg.days} days / ${pkg.nights} nights`)}
            </span>
            <span className="journey-flip-hint mt-4 inline-flex items-center justify-center gap-2 text-[10px] font-semibold text-muted-foreground">
              <Rotate3D size={13} />
              {t("Explore this journey")}
            </span>
          </button>
          <div
            id={backId}
            className="journey-back"
            aria-hidden={!flipped}
            inert={!flipped}
          >
            <button
              ref={closeButton}
              type="button"
              onClick={close}
              aria-label={t(`Back to photo for ${pkg.title}`)}
              className="journey-close"
            >
              <X size={16} />
            </button>
            <h3 className="journey-back-title font-display text-xl font-semibold leading-snug text-white">
              {t(pkg.title)}
            </h3>
            <p className="journey-back-description text-sm leading-7 text-white/75">
              {t(pkg.shortDescription)}
            </p>
            <div className="flex items-end justify-between gap-3 border-y border-white/20 py-4 text-start">
              <span className="text-xs text-white/70">
                {t(`${pkg.days} days`)}
                <br />
                {t(`${pkg.nights} nights`)}
              </span>
              <span className="text-end">
                <span className="block text-[9px] font-semibold uppercase tracking-widest text-white/55">
                  {t("Starting from")}
                </span>
                <span className="mt-1 block font-display text-lg font-semibold text-white">
                  {t(formatPrice(pkg.discountPrice ?? pkg.price))}
                </span>
              </span>
            </div>
            <Link
              to="/tours/$slug"
              params={{ slug: pkg.slug }}
              className="journey-details-link travel-button brand-gradient mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-white"
            >
              {t("View details ")}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
