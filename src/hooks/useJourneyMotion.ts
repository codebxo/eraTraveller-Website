import { useEffect, type RefObject } from "react";
import { journeyCardPose, journeyProgress } from "@/lib/journeyMotion";
import { useMotionActivity } from "@/hooks/useMotionActivity";

export function useJourneyMotion(
  sectionRef: RefObject<HTMLElement | null>,
  revision: string,
) {
  const { active, reducedMotion } = useMotionActivity(sectionRef);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !active || reducedMotion) return;
    const cards = Array.from(
      section.querySelectorAll<HTMLElement>("[data-journey-card]"),
    );
    let frame = 0;
    const update = () => {
      frame = 0;
      // Read layout first, then apply transforms together without React renders.
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = journeyProgress(rect.top, rect.height, viewport);
      const cardPoses = cards.map((card, index) =>
        journeyCardPose(card.getBoundingClientRect().top, viewport, index),
      );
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
  }, [sectionRef, active, reducedMotion, revision]);
  return { active, reducedMotion };
}
