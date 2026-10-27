import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLanguage } from "@/i18n/LanguageProvider";

/** Keeps native touch/keyboard scrolling, and pauses while a visitor is reading. */
export function useRailAutoplay(
  ref: RefObject<HTMLDivElement | null>,
  count: number,
  enabled: boolean,
) {
  const { isRTL } = useLanguage();
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node || count < 2 || !enabled || paused || reducedMotion) return;
    let timer: ReturnType<typeof setTimeout>;
    let visible = false;
    let hovering = false;
    let focused = false;
    const schedule = () => {
      clearTimeout(timer);
      if (!visible || hovering || focused || document.hidden) return;
      if (node.scrollWidth <= node.clientWidth + 5) return;
      timer = setTimeout(() => {
        const card = node.firstElementChild as HTMLElement | null;
        const gap = parseFloat(getComputedStyle(node).columnGap) || 24;
        const atEnd =
          Math.abs(node.scrollLeft) + node.clientWidth >= node.scrollWidth - 8;
        node.scrollTo({
          left: atEnd
            ? 0
            : (isRTL ? -1 : 1) *
              (Math.abs(node.scrollLeft) +
                (card?.offsetWidth ?? node.clientWidth) +
                gap),
          behavior: "smooth",
        });
        schedule();
      }, 5500);
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = true;
      clearTimeout(timer);
    };
    const onLeave = () => {
      hovering = false;
      schedule();
    };
    const onFocus = () => {
      focused = true;
      clearTimeout(timer);
    };
    const onPointerDown = () => clearTimeout(timer);
    const onBlur = (event: FocusEvent) => {
      focused = node.contains(event.relatedTarget as Node | null);
      schedule();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        schedule();
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(node);
    node.addEventListener("pointerenter", onEnter);
    node.addEventListener("pointerleave", onLeave);
    node.addEventListener("pointerdown", onPointerDown);
    node.addEventListener("pointerup", schedule);
    node.addEventListener("pointercancel", schedule);
    node.addEventListener("focusin", onFocus);
    node.addEventListener("focusout", onBlur);
    node.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      resizeObserver.disconnect();
      node.removeEventListener("pointerenter", onEnter);
      node.removeEventListener("pointerleave", onLeave);
      node.removeEventListener("pointerdown", onPointerDown);
      node.removeEventListener("pointerup", schedule);
      node.removeEventListener("pointercancel", schedule);
      node.removeEventListener("focusin", onFocus);
      node.removeEventListener("focusout", onBlur);
      node.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [ref, count, enabled, paused, reducedMotion, isRTL]);
  return { paused, setPaused, reducedMotion };
}
