import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Runs continuous motion only while its section and browser tab are visible. */
export function useMotionActivity<T extends HTMLElement>(
  ref: RefObject<T | null>,
) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting));
    });
    observer.observe(node);
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref]);
  return { active: visible && pageVisible && !reducedMotion, reducedMotion };
}
