export function releaseStartupCover() {
  document.documentElement.removeAttribute("data-intro-pending");
}

export function finishStartupIntro() {
  releaseStartupCover();
  document.documentElement.removeAttribute("data-intro-active");
}

export const HERO_VIDEO_UNAVAILABLE = "era:hero-video-unavailable";

/** Keep the intro over the page until the browser has presented a real video frame. */
export function waitForHeroFrame(onReady: () => void): () => void {
  const video = document.querySelector<HTMLVideoElement>("#home video");
  if (!video?.querySelector("source[src]")) {
    onReady();
    return () => {};
  }

  let finished = false;
  let videoFrame: number | undefined;
  let animationFrame: number | undefined;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timeout);
    onReady();
  };
  const check = () => {
    if (
      finished ||
      videoFrame !== undefined ||
      video.paused ||
      video.readyState < 2
    )
      return;
    if (typeof video.requestVideoFrameCallback === "function") {
      videoFrame = video.requestVideoFrameCallback(finish);
    } else {
      animationFrame = window.requestAnimationFrame(finish);
    }
  };
  // An unavailable video becomes a final static fallback, rather than trapping the visitor.
  const timeout = window.setTimeout(() => {
    video.dispatchEvent(new Event(HERO_VIDEO_UNAVAILABLE));
  }, 20000);
  video.addEventListener("playing", check);
  video.addEventListener("loadeddata", check);
  video.addEventListener("error", finish, true);
  video.addEventListener(HERO_VIDEO_UNAVAILABLE, finish);
  if (video.error || video.dataset["playbackFailed"] === "true") finish();
  else check();

  return () => {
    finished = true;
    window.clearTimeout(timeout);
    video.removeEventListener("playing", check);
    video.removeEventListener("loadeddata", check);
    video.removeEventListener("error", finish, true);
    video.removeEventListener(HERO_VIDEO_UNAVAILABLE, finish);
    if (videoFrame !== undefined) video.cancelVideoFrameCallback(videoFrame);
    if (animationFrame !== undefined)
      window.cancelAnimationFrame(animationFrame);
  };
}
