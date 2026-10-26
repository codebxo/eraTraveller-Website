import { useEffect, useRef, useState } from "react";
import { ChevronsRight } from "lucide-react";
import logoArtwork from "@/assets/logo.svg?raw";

function shouldPlayIntro() {
  if (typeof window === "undefined") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A welcome on each full page load, separate from route navigation. */
export function BrandIntro() {
  const [visible, setVisible] = useState(shouldPlayIntro);
  const [leaving, setLeaving] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    document.getElementById("startup-fallback")?.remove();

    const leaveTimer = window.setTimeout(() => setLeaving(true), 3150);
    // Always release the page, even if animation events are interrupted.
    const closeTimer = window.setTimeout(() => setVisible(false), 4000);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      if (motion.matches) setVisible(false);
    };
    motion.addEventListener("change", handleMotionChange);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(closeTimer);
      motion.removeEventListener("change", handleMotionChange);
      dialog.close();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <dialog
      ref={dialogRef}
      className="brand-intro"
      data-leaving={leaving}
      aria-label="Welcome to eraTraveller"
      onCancel={(event) => {
        event.preventDefault();
        setLeaving(true);
      }}
      onAnimationEnd={(event) => {
        if (event.animationName === "brand-intro-exit") setVisible(false);
      }}
    >
      <div className="brand-intro-center">
        <div
          className="brand-intro-wordmark"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: logoArtwork }}
        />
        <p className="brand-intro-caption">Your next journey starts here.</p>
        <span className="brand-intro-accent" aria-hidden="true" />
      </div>
      <button
        type="button"
        className="brand-intro-skip"
        aria-label="Skip intro"
        title="Skip intro"
        onClick={() => setLeaving(true)}
      >
        <ChevronsRight className="size-3.5" aria-hidden="true" />
      </button>
    </dialog>
  );
}
