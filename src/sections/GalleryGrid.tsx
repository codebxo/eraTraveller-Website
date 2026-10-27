import { useLanguage } from "@/i18n/LanguageProvider";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/types";

const galleryRegions = [
  "All",
  "Saudi Arabia",
  "Kerala",
  "International",
] as const;
function matchesRegion(image: GalleryImage, region: string) {
  const place = `${image.destination} ${image.title} ${image.category}`;
  const saudi =
    /saudi|alula|riyadh|jeddah|taif|abha|jizan|farasan|baha|hegra/i.test(place);
  const kerala = /kerala|munnar|wayanad|kumarakom|varkala|alleppey|kochi/i.test(
    place,
  );
  return (
    region === "All" ||
    (region === "Saudi Arabia"
      ? saudi
      : region === "Kerala"
        ? kerala
        : !saudi && !kerala)
  );
}

export function GalleryGrid({
  images,
  showFilters = true,
}: {
  images: GalleryImage[];
  showFilters?: boolean;
}) {
  const { t, isRTL } = useLanguage();

  const [region, setRegion] = useState("All");
  const [active, setActive] = useState<GalleryImage | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = useReducedMotion();
  const visible = useMemo(
    () => images.filter((image) => matchesRegion(image, region)),
    [images, region],
  );
  const changeImage = (step: number) => {
    if (!active || !visible.length) return;
    const index = visible.findIndex((image) => image.id === active.id);
    setActive(
      visible[(index + step + visible.length) % visible.length] ?? null,
    );
    setZoomed(false);
  };
  useEffect(() => {
    if (!active || !playing || zoomed || reducedMotion || visible.length < 2)
      return;
    const timer = setTimeout(() => {
      const index = visible.findIndex((image) => image.id === active.id);
      setActive(visible[(index + 1) % visible.length] ?? null);
    }, 5500);
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [active, playing, zoomed, reducedMotion, visible]);
  return (
    <div>
      {showFilters && (
        <div
          className="mb-8 flex flex-wrap justify-center gap-2"
          aria-label={t("Filter gallery")}
        >
          {galleryRegions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              aria-pressed={region === r}
              className={cn(
                "rounded-full border px-5 py-2.5 text-xs font-semibold transition",
                region === r
                  ? "brand-gradient border-transparent text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
              )}
            >
              {t(r)}
            </button>
          ))}
        </div>
      )}
      {visible.length ? (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {visible.map((image, i) => (
            <Reveal
              key={`${region}-${image.id}`}
              delay={(i % 3) * 60}
              variant="image"
              className="break-inside-avoid"
            >
              <button
                type="button"
                aria-label={t(`Open ${image.title}`)}
                onClick={() => {
                  setZoomed(false);
                  setPlaying(false);
                  setActive(image);
                }}
                className={cn(
                  "gallery-tile group relative block w-full overflow-hidden rounded-[1.3rem] bg-secondary text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
                  i % 5 === 0
                    ? "aspect-[4/5]"
                    : i % 3 === 0
                      ? "aspect-square"
                      : "aspect-[4/3]",
                )}
              >
                <img
                  src={image.image}
                  alt={t(
                    image.description || `${image.title}, ${image.destination}`,
                  )}
                  loading="lazy"
                  width={1000}
                  height={1000}
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-linear-to-t from-primary-deep/75 via-transparent to-transparent" />
                <span className="gallery-caption absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                  <span>
                    <span className="block text-[9px] font-semibold tracking-[0.18em] uppercase opacity-80">
                      {t(image.destination)}
                    </span>
                    <span className="mt-1 block font-display text-base font-semibold">
                      {t(image.title)}
                    </span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/50 transition group-hover:bg-white group-hover:text-primary">
                    <ArrowUpRight className="size-4" />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-secondary/30 p-12 text-center">
          <Camera className="mx-auto size-9 text-accent" />
          <h3 className="mt-4 font-display text-xl font-bold text-primary">
            {t("More moments to come")}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(
              "There are no photos in this collection yet. Explore another destination.",
            )}
          </p>
          {region !== "All" && (
            <button
              onClick={() => setRegion("All")}
              className="mt-5 text-sm font-semibold text-accent"
            >
              {t("View all photos")}
            </button>
          )}
        </div>
      )}
      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) {
            setActive(null);
            setZoomed(false);
            setPlaying(false);
          }
        }}
      >
        <DialogContent
          className="max-h-[92svh] w-[calc(100%_-_2rem)] max-w-5xl! overflow-y-auto border-0 bg-card p-3 sm:p-4"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") changeImage(isRTL ? 1 : -1);
            if (e.key === "ArrowRight") changeImage(isRTL ? -1 : 1);
          }}
        >
          {active && (
            <>
              <div className="gallery-lightbox-toolbar flex items-center justify-between gap-3 pb-3 pe-9 text-xs text-muted-foreground">
                <span dir="ltr">
                  {visible.findIndex((image) => image.id === active.id) + 1} /{" "}
                  {visible.length}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label={t(
                      zoomed ? "Zoom out of photo" : "Zoom into photo",
                    )}
                    aria-pressed={zoomed}
                    onClick={() => {
                      setZoomed(!zoomed);
                      setPlaying(false);
                    }}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border px-3 font-semibold text-primary"
                  >
                    {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                    {t(zoomed ? "Zoom out" : "Zoom in")}
                  </button>
                  {visible.length > 1 && !reducedMotion && (
                    <button
                      type="button"
                      aria-label={t(
                        playing
                          ? "Pause photo slideshow"
                          : "Play photo slideshow",
                      )}
                      aria-pressed={playing}
                      onClick={() => {
                        setPlaying(!playing);
                        setZoomed(false);
                      }}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border px-3 font-semibold text-primary"
                    >
                      {playing ? <Pause size={15} /> : <Play size={15} />}
                      {t(playing ? "Pause" : "Play")}
                    </button>
                  )}
                </div>
              </div>
              <div className="relative overflow-hidden rounded-xl bg-secondary/40">
                {playing && !reducedMotion && (
                  <span
                    key={active.id}
                    aria-hidden="true"
                    className="gallery-slideshow-progress"
                  />
                )}
                <button
                  type="button"
                  aria-label={t(
                    zoomed ? "Zoom out of photo" : "Zoom into photo",
                  )}
                  onClick={() => {
                    setZoomed(!zoomed);
                    setPlaying(false);
                  }}
                  className={`gallery-zoom-trigger block w-full ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                >
                  <img
                    key={active.id}
                    src={active.image}
                    alt={t(active.description || active.title)}
                    className={`gallery-lightbox-image max-h-[60svh] w-full object-contain ${zoomed ? "is-zoomed" : ""}`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between gap-4 px-2 py-3">
                <div className="min-w-0 flex-1">
                  <DialogTitle className="break-words font-display text-lg font-bold text-primary">
                    {t(active.title)}
                  </DialogTitle>
                  <DialogDescription className="mt-1 break-words text-xs text-muted-foreground">
                    {t(active.destination)}
                    {active.description && <> · {t(active.description)}</>}
                  </DialogDescription>
                </div>
                {visible.length > 1 && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      aria-label={t("Previous photo")}
                      onClick={() => changeImage(-1)}
                      className="grid size-10 place-items-center rounded-full border border-border text-primary hover:bg-secondary"
                    >
                      <ArrowLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={t("Next photo")}
                      onClick={() => changeImage(1)}
                      className="grid size-10 place-items-center rounded-full border border-border text-primary hover:bg-secondary"
                    >
                      <ArrowRight className="size-4" />
                    </button>
                  </div>
                )}
              </div>
              {visible.length > 1 && (
                <div
                  className="no-scrollbar flex gap-2 overflow-x-auto px-1 pb-1"
                  aria-label={t("Choose gallery photo")}
                >
                  {visible.map((image) => (
                    <button
                      key={image.id}
                      type="button"
                      aria-label={t(`Show ${image.title}`)}
                      aria-pressed={image.id === active.id}
                      onClick={() => {
                        setZoomed(false);
                        setActive(image);
                      }}
                      className={`gallery-thumbnail shrink-0 overflow-hidden rounded-lg border-2 ${image.id === active.id ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}
                    >
                      <img
                        src={image.image}
                        alt=""
                        loading="lazy"
                        width={72}
                        height={54}
                        className="h-12 w-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
