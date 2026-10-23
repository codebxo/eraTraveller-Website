import { useEffect, type RefObject } from "react";
import {
  journeyCardPose,
  journeyPlanePose,
  journeyProgress,
} from "@/lib/journeyMotion";
import { useMotionActivity } from "@/hooks/useMotionActivity";

export function useJourneyMotion(
  sectionRef: RefObject<HTMLElement | null>,
  pathRef: RefObject<SVGPathElement | null>,
  revision: string,
) {
  const { active, reducedMotion } = useMotionActivity(sectionRef);
  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path || !active || reducedMotion) return;
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>("[data-journey-card]"),
    );
    const plane = section.querySelector<HTMLElement>("[data-journey-plane]");
    const trail = section.querySelector<SVGPathElement>("[data-journey-trail]");
    let frame = 0;
    const update = () => {
      frame = 0;
      // Read layout first, then apply transforms together without React renders.
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = journeyProgress(rect.top, rect.height, viewport);
      const heading = section.querySelector(".journey-heading");
      const headingBottom = heading
        ? heading.getBoundingClientRect().bottom - rect.top + 16
        : 0;
      const inset = Math.min(headingBottom, Math.max(0, rect.height - 240));
      const pose = journeyPlanePose(
        path,
        progress,
        rect.width,
        rect.height - inset,
      );
      const cardPoses = cards.map((card, index) =>
        journeyCardPose(card.getBoundingClientRect().top, viewport, index),
      );
      section.style.setProperty("--flight-inset", `${inset}px`);
      plane?.style.setProperty("--plane-x", `${pose.x}px`);
      plane?.style.setProperty("--plane-y", `${pose.y}px`);
      plane?.style.setProperty("--plane-angle", `${pose.angle}deg`);
      trail?.style.setProperty("stroke-dashoffset", String(1 - progress));
      section.dataset["journeyProgress"] = progress.toFixed(4);
      cards.forEach((card, index) => {
        const cardPose = cardPoses[index];
        if (!cardPose) return;
        card.style.setProperty("--card-lift", `${cardPose.lift}px`);
        card.style.setProperty("--card-turn", `${cardPose.turn}deg`);
        card.style.setProperty("--card-scale", String(cardPose.scale));
        card.style.setProperty("--card-opacity", String(cardPose.opacity));
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(section);
    // The sticky header changes height as scrolling begins. Its transition
    // moves this section even after the last scroll event has fired.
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
      plane?.removeAttribute("style");
      section.style.removeProperty("--flight-inset");
      trail?.style.removeProperty("stroke-dashoffset");
      cards.forEach((card) => {
        for (const property of [
          "--card-lift",
          "--card-turn",
          "--card-scale",
          "--card-opacity",
        ])
          card.style.removeProperty(property);
      });
    };
  }, [sectionRef, pathRef, active, reducedMotion, revision]);
  return { active, reducedMotion };
}
