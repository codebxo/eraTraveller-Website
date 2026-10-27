import { useEffect, useRef } from "react";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    let max = 0;
    let needsMeasure = true;
    const update = () => {
      frame = 0;
      if (needsMeasure) {
        max = document.documentElement.scrollHeight - window.innerHeight;
        needsMeasure = false;
      }
      const progress =
        max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      ref.current?.style.setProperty("transform", `scaleX(${progress})`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const layoutChanged = () => {
      needsMeasure = true;
      schedule();
    };
    const observer = new ResizeObserver(layoutChanged);
    observer.observe(document.body);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", layoutChanged);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", layoutChanged);
    };
  }, []);
  return <div ref={ref} className="site-scroll-progress" aria-hidden="true" />;
}
