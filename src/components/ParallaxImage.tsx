import { useEffect, useRef } from "react";
import { useMotionActivity } from "@/hooks/useMotionActivity";
import { cn } from "@/lib/utils";

export function ParallaxImage({
  src,
  alt,
  className,
  width = 1100,
  height = 1100,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useMotionActivity(ref);
  useEffect(() => {
    const node = ref.current;
    // Keep touch scrolling light; image reveals still work on small screens.
    if (!node || !active || !window.matchMedia("(min-width: 768px)").matches)
      return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(
          1,
          (window.innerHeight - rect.top) / (window.innerHeight + rect.height),
        ),
      );
      node.style.setProperty("--image-shift", `${(progress - 0.5) * 64}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      node.style.removeProperty("--image-shift");
    };
  }, [active]);
  return (
    <div
      ref={ref}
      className={cn("parallax-image overflow-hidden", className)}
      data-motion-active={active}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        width={width}
        height={height}
        className="size-full object-cover"
      />
    </div>
  );
}
