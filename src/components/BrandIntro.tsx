import { useLanguage } from "@/i18n/LanguageProvider";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronsRight } from "lucide-react";
import logoArtwork from "@/assets/logo.svg?raw";
import {
  finishStartupIntro,
  releaseStartupCover,
  waitForHeroFrame,
} from "@/lib/startup";

const logoViewBox = logoArtwork.match(/viewBox="([^"]+)"/)?.[1];
const logoParts = [
  ...logoArtwork.matchAll(/<g\b[^>]*data-logo-part[\s\S]*?<\/g>/g),
].map(([artwork]) => ({
  index: Number(artwork.match(/--letter-index:(\d+)/)?.[1] ?? 0),
  artwork: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${logoViewBox}" fill-rule="evenodd" aria-hidden="true">${artwork}</svg>`,
}));

function shouldPlayIntro() {
  if (typeof window === "undefined") return false;
  return (
    document.documentElement.hasAttribute("data-intro-pending") &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** A welcome on each full page load, separate from route navigation. */
export function BrandIntro() {
  const { t } = useLanguage();

  const [visible, setVisible] = useState(shouldPlayIntro);
  const [leaving, setLeaving] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestExit = useRef(() => {});

  useEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    document.documentElement.setAttribute("data-intro-active", "");
    dialog.showModal();
    releaseStartupCover();

    let animationFinished = false;
    let videoReady = false;
    let exitStarted = false;
    let closeTimer: number | undefined;
    const tryExit = () => {
      if (!animationFinished || exitStarted) return;
      setWaiting(!videoReady);
      if (!videoReady) return;
      exitStarted = true;
      setLeaving(true);
      // Release the modal even if the exit animation event is interrupted.
      closeTimer = window.setTimeout(() => setVisible(false), 750);
    };
    const finishAnimation = () => {
      animationFinished = true;
      tryExit();
    };
    requestExit.current = finishAnimation;
    const leaveTimer = window.setTimeout(finishAnimation, 3150);
    const stopWaiting = waitForHeroFrame(() => {
      videoReady = true;
      tryExit();
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      if (motion.matches) setVisible(false);
    };
    motion.addEventListener("change", handleMotionChange);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(closeTimer);
      stopWaiting();
      requestExit.current = () => {};
      finishStartupIntro();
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
      data-waiting={waiting}
      aria-label={t("Welcome to eraTraveller")}
      onCancel={(event) => {
        event.preventDefault();
        requestExit.current();
      }}
      onAnimationEnd={(event) => {
        if (event.animationName === "brand-intro-exit") setVisible(false);
      }}
    >
      <div className="brand-intro-center">
        <div className="brand-intro-wordmark" aria-hidden="true">
          {logoParts.map((part, index) => (
            <span
              key={index}
              className="brand-intro-letter"
              style={{ "--letter-index": part.index } as CSSProperties}
              dangerouslySetInnerHTML={{ __html: part.artwork }}
            />
          ))}
        </div>
        <p className="brand-intro-caption">
          {t("Your next journey starts here.")}
        </p>
        <span className="brand-intro-accent" aria-hidden="true" />
      </div>
      <button
        type="button"
        className="brand-intro-skip"
        aria-label={t("Skip intro")}
        title={t("Skip intro")}
        onClick={() => requestExit.current()}
      >
        <ChevronsRight className="size-3.5" aria-hidden="true" />
      </button>
    </dialog>
  );
}
