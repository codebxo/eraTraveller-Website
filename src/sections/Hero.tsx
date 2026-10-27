import { useLanguage } from "@/i18n/LanguageProvider";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { AnimatedHeading } from "@/components/AnimatedHeading";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSiteContent } from "@/hooks/useSiteContent";
import { HERO_VIDEO_UNAVAILABLE } from "@/lib/startup";

export function Hero() {
  const { t } = useLanguage();

  const { content } = useSiteContent();
  const hero = content.hero;
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackFailed, setPlaybackFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    let cancelled = false;
    const bounds = section.getBoundingClientRect();
    let inView = bounds.bottom > 0 && bounds.top < window.innerHeight;
    const unavailable = () => {
      video.pause();
      video.dataset["playbackFailed"] = "true";
      setPlaybackFailed(true);
    };
    video.addEventListener(HERO_VIDEO_UNAVAILABLE, unavailable);
    video.addEventListener("error", unavailable, true);
    delete video.dataset["playbackFailed"];
    setPlaybackFailed(false);
    if (
      hero.video &&
      video.currentSrc &&
      video.currentSrc !== new URL(hero.video, document.baseURI).href
    )
      video.load();

    const syncPlayback = () => {
      const shouldPlay =
        Boolean(hero.video) &&
        !reduceMotion &&
        inView &&
        !document.hidden &&
        video.dataset["playbackFailed"] !== "true";
      if (!shouldPlay) {
        video.pause();
        return;
      }
      if (!video.paused) return;
      void video.play().catch((error: unknown) => {
        if (
          !cancelled &&
          !(error instanceof DOMException && error.name === "AbortError")
        )
          video.dispatchEvent(new Event(HERO_VIDEO_UNAVAILABLE));
      });
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { rootMargin: "100px 0px" },
    );
    observer.observe(section);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.removeEventListener(HERO_VIDEO_UNAVAILABLE, unavailable);
      video.removeEventListener("error", unavailable, true);
      video.pause();
    };
  }, [reduceMotion, hero.video, hero.enabled]);

  if (!hero.enabled) return null;

  const safeHref = (value: string) =>
    (value.startsWith("/") && !value.startsWith("//")) ||
    /^https:\/\//i.test(value)
      ? value
      : "/";

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label={t("eraTraveller travel film")}
      className="relative isolate min-h-[calc(100svh-7.25rem)] overflow-hidden bg-primary lg:min-h-[calc(100svh-5.25rem)]"
    >
      <video
        ref={videoRef}
        className="hero-video-motion absolute inset-0 size-full object-cover"
        loop
        muted
        autoPlay={!reduceMotion && !playbackFailed}
        playsInline
        preload={reduceMotion ? "none" : "auto"}
        poster={
          reduceMotion || playbackFailed ? hero.poster || undefined : undefined
        }
        aria-hidden="true"
        tabIndex={-1}
      >
        {hero.video && <source src={hero.video} type="video/mp4" />}
      </video>
      <div
        aria-hidden="true"
        className="hero-violet-overlay pointer-events-none absolute inset-0"
      />
      <div className="hero-copy-enter relative z-10 mx-auto flex min-h-[inherit] max-w-6xl flex-col items-center justify-center px-5 pt-12 pb-24 text-center text-white sm:px-8 sm:pb-28">
        <p className="mb-5 inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.28em] text-white/90 uppercase sm:text-sm">
          <span className="size-1.5 rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]" />
          {t(hero.eyebrow)}
          <span className="size-1.5 rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]" />
        </p>
        <AnimatedHeading
          as="h1"
          text={hero.title}
          className="mx-auto max-w-5xl text-balance font-display text-4xl leading-[1.08] font-bold tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
        />
        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg lg:text-xl">
          {t(hero.description)}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <a
            href={safeHref(hero.primaryHref)}
            className="brand-gradient inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-deep/25 transition duration-300 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-deep sm:px-7"
          >
            {t(hero.primaryLabel)}
            <ArrowUpRight className="size-4" />
          </a>
          <a
            href={safeHref(hero.secondaryHref)}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/65 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-deep sm:px-7"
          >
            {t(hero.secondaryLabel)}
          </a>
        </div>
      </div>
      <a
        href="#discovery-planner"
        aria-label={t("Scroll to the trip planner")}
        className="absolute bottom-5 left-1/2 z-10 inline-flex -translate-x-1/2 flex-col items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-semibold tracking-[0.18em] text-white/75 uppercase transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:bottom-6"
      >
        {t("Plan your escape")}
        <ArrowDown className="size-4 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
