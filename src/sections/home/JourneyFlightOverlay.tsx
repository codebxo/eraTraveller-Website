import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function JourneyAirplane() {
  return (
    <svg
      className="journey-plane-art"
      viewBox="0 0 120 120"
      focusable="false"
      aria-hidden="true"
    >
      <path
        className="journey-plane-wings"
        d="M55 39 14 53Q8 55 11 62L53 56 51 79 39 90 39 96 58 90 62 90 81 96 81 90 69 79 67 56 109 62Q112 55 106 53L65 39Z"
      />
      <path
        className="journey-plane-wing-detail"
        d="m18 56 31-9-1 5-28 8zm84 0-31-9 1 5 28 8z"
      />
      <path
        className="journey-plane-engine"
        d="M35 53q-5 2-5 8v7q0 4 5 5l8-2 3-17zm50 0q5 2 5 8v7q0 4-5 5l-8-2-3-17z"
      />
      <path
        className="journey-plane-body"
        d="M60 7c-8 11-8 25-7 37l-1 35-10 11v6l16-5h4l16 5v-6L68 79l-1-35c1-12 1-26-7-37Z"
      />
      <path
        className="journey-plane-cockpit"
        d="M60 16q-5 6-4 12h8q1-6-4-12Z"
      />
      <path
        className="journey-plane-stripe"
        d="M54 32h12v4H54zM55 76h10v4H55z"
      />
      <g className="journey-plane-windows">
        <circle cx="57" cy="42" r="1.35" />
        <circle cx="63" cy="42" r="1.35" />
        <circle cx="57" cy="48" r="1.35" />
        <circle cx="63" cy="48" r="1.35" />
        <circle cx="57" cy="54" r="1.35" />
        <circle cx="63" cy="54" r="1.35" />
        <circle cx="57" cy="60" r="1.35" />
        <circle cx="63" cy="60" r="1.35" />
        <circle cx="57" cy="66" r="1.35" />
        <circle cx="63" cy="66" r="1.35" />
      </g>
    </svg>
  );
}

/** One scroll-linked flight follows a continuous route across the two travel boards. */
export function JourneyFlightOverlay() {
  const layer = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = layer.current;
    const svg = root?.querySelector<SVGSVGElement>(".journey-global-route");
    const plane = root?.querySelector<HTMLElement>(
      "[data-global-journey-plane]",
    );
    const geometry = root?.querySelector<SVGGElement>(
      "[data-global-flight-geometry]",
    );
    const trail = root?.querySelector<SVGPathElement>(
      "[data-global-journey-route]",
    );
    const dots = root?.querySelector<SVGPathElement>(
      "[data-global-journey-dots]",
    );
    const first = document.getElementById("international-packages");
    const last = document.getElementById("kerala-packages");
    if (
      !root ||
      !svg ||
      !geometry ||
      !plane ||
      !trail ||
      !dots ||
      !first ||
      !last ||
      reduceMotion
    )
      return;

    let frame = 0;
    let routeDistance = 0;
    let routeWidth = 0;
    let routeLength = 0;
    let trailPoints: string[] = [];
    let trailSampledThrough = 0;
    let previousScrollY = window.scrollY;
    let scrollDirection: 1 | -1 = 1;
    const update = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const scrollDelta = scrollY - previousScrollY;
      if (Math.abs(scrollDelta) > 0.5)
        scrollDirection = scrollDelta > 0 ? 1 : -1;
      previousScrollY = scrollY;
      const firstRect = first.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      svg.setAttribute("viewBox", `0 0 ${viewportWidth} ${viewportHeight}`);
      // Keep the aircraft's center far enough inside the section to avoid
      // clipping its wings at the start of the route.
      const startOffset = Math.min(48, Math.max(36, firstRect.height * 0.05));
      const startDocumentY = firstRect.top + scrollY + startOffset;
      const endDocumentY = lastRect.bottom + scrollY - 48;
      const distance = endDocumentY - startDocumentY;

      if (distance < 160 || viewportWidth < 120) {
        root.dataset["active"] = "false";
        return;
      }

      const triggerStart = startDocumentY - viewportHeight * 0.25;
      const triggerEnd = endDocumentY - viewportHeight * 0.25;
      const rawProgress =
        (scrollY - triggerStart) / (triggerEnd - triggerStart);
      const scrollProgress = Math.max(0, Math.min(1, rawProgress));
      const startScreenY = startDocumentY - scrollY;
      const left = Math.max(64, viewportWidth * 0.18);
      const right = Math.min(viewportWidth - 64, viewportWidth * 0.82);
      if (
        Math.abs(distance - routeDistance) > 1 ||
        viewportWidth !== routeWidth
      ) {
        const d = [
          `M ${right} 0`,
          `C ${right} ${distance * 0.055}, ${left} ${distance * 0.055}, ${left} ${distance * 0.14}`,
          `C ${left} ${distance * 0.205}, ${right} ${distance * 0.205}, ${right} ${distance * 0.31}`,
          `C ${right} ${distance * 0.365}, ${left} ${distance * 0.365}, ${left} ${distance * 0.48}`,
          `C ${left} ${distance * 0.545}, ${right} ${distance * 0.545}, ${right} ${distance * 0.66}`,
          `C ${right} ${distance * 0.725}, ${left} ${distance * 0.725}, ${left} ${distance * 0.84}`,
          `C ${left} ${distance * 0.905}, ${right} ${distance * 0.905}, ${left + (right - left) * 0.18} ${distance}`,
        ].join(" ");
        trail.setAttribute("d", d);
        routeDistance = distance;
        routeWidth = viewportWidth;
        routeLength = trail.getTotalLength();
        trailPoints = [];
        trailSampledThrough = 0;
      }
      geometry.setAttribute("transform", `translate(0 ${startScreenY})`);
      // Track the route against a fixed reading line in the viewport so the
      // plane stays inside the two sections as they pass behind it.
      const targetY = viewportHeight * 0.25 - startScreenY;
      let low = 0;
      let high = routeLength;
      for (let iteration = 0; iteration < 18; iteration += 1) {
        const middle = (low + high) / 2;
        if (trail.getPointAtLength(middle).y < targetY) low = middle;
        else high = middle;
      }
      const progress =
        rawProgress <= 0
          ? 0
          : rawProgress >= 1
            ? 1
            : (low + high) / (2 * routeLength);
      const travelled = routeLength * progress;
      const point = trail.getPointAtLength(travelled);
      const before = trail.getPointAtLength(Math.max(0, travelled - 2));
      const after = trail.getPointAtLength(
        Math.min(routeLength, travelled + 2),
      );
      const angle =
        (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI +
        90 +
        (scrollDirection === -1 ? 180 : 0);
      if (progress <= 0) {
        dots.setAttribute("d", "");
      } else {
        const interval = 20;
        if (trailPoints.length === 0) {
          const start = trail.getPointAtLength(0);
          trailPoints.push(`M ${start.x} ${start.y}`);
        }
        const completedIntervals = Math.floor(travelled / interval);
        while (trailSampledThrough / interval < completedIntervals) {
          trailSampledThrough += interval;
          const sample = trail.getPointAtLength(trailSampledThrough);
          trailPoints.push(`L ${sample.x} ${sample.y}`);
        }
        dots.setAttribute(
          "d",
          `${trailPoints.slice(0, completedIntervals + 1).join(" ")} L ${point.x} ${point.y}`,
        );
      }
      const edge = 60;
      const x = Math.max(edge, Math.min(viewportWidth - edge, point.x));
      const y = point.y;
      plane.style.setProperty("--plane-x", `${x}px`);
      plane.style.setProperty("--plane-y", `${y + startScreenY}px`);
      plane.style.setProperty("--plane-angle", `${angle}deg`);
      root.dataset["progress"] = progress.toFixed(4);
      root.dataset["scrollProgress"] = scrollProgress.toFixed(4);
      root.dataset["active"] = String(rawProgress >= 0 && rawProgress <= 1);
      root.dataset["startY"] = String(startDocumentY);
      root.dataset["endY"] = String(endDocumentY);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(first);
    observer.observe(last);
    const header = document.querySelector(".travel-navbar");
    if (header) observer.observe(header);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reduceMotion]);

  return (
    <div
      ref={layer}
      className="journey-global-flight"
      data-global-journey-flight
      data-active="false"
      aria-hidden="true"
    >
      <svg
        className="journey-global-route"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
      >
        <g data-global-flight-geometry>
          <path data-global-journey-route d="M 0 0" />
          <path data-global-journey-dots d="" />
        </g>
      </svg>
      <div className="journey-global-plane" data-global-journey-plane>
        <JourneyAirplane />
      </div>
    </div>
  );
}
