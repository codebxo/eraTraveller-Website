import { useLanguage } from "@/i18n/LanguageProvider";
import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import parallaxImg from "@/assets/parallax.jpg";

export function ParallaxBanner() {
  const { t } = useLanguage();

  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const progress =
          (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        setOffset((progress - 0.5) * 90);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="relative h-[70vh] min-h-[440px] overflow-hidden"
    >
      <img
        src={parallaxImg}
        alt={t("Traveller standing above the clouds on a mountain ridge")}
        loading="lazy"
        width={1920}
        height={1080}
        className="absolute inset-x-0 -top-[12%] h-[124%] w-full object-cover will-change-transform"
        style={{ transform: `translate3d(0, ${offset}px, 0)` }}
      />
      <div className="absolute inset-0 bg-linear-to-r from-primary-deep/85 via-primary/45 to-accent/35" />

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 text-primary-foreground sm:px-6">
        <h2 className="max-w-3xl font-display text-4xl leading-tight font-extrabold sm:text-6xl">
          {t("Travel More. Discover More. Live More.")}
        </h2>
        <p className="mt-5 max-w-xl text-base/relaxed opacity-85">
          {t(
            "From a weekend in the desert to a month across Europe — we handle the logistics so the memories are the only thing you carry home.",
          )}
        </p>
      </div>

      {[
        { top: "18%", left: "72%", label: "Cappadocia" },
        { top: "58%", left: "84%", label: "Baku" },
        { top: "72%", left: "58%", label: "Malé" },
      ].map((pin, i) => (
        <span
          key={pin.label}
          style={{
            top: pin.top,
            left: pin.left,
            animationDelay: `${i * 1.2}s`,
          }}
          className="absolute hidden animate-float items-center gap-1.5 rounded-full glass-dark px-3 py-1.5 text-xs font-medium text-primary-foreground lg:inline-flex"
        >
          <MapPin className="size-3.5" /> {t(pin.label)}
        </span>
      ))}
    </section>
  );
}
