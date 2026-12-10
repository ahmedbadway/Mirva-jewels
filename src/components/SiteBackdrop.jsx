import { useEffect, useRef, useState } from "react";
import { media } from "../data/Catalog.js";
import { asset } from "../utils/Images.js";
import { setBackdropRefused, useBackdrop } from "../utils/Backdrop.js";

// Softening per step of enlargement: a 576px-wide video on a 1440px screen (2.5x) gets 3.6px.
const SOFTEN = 2.4;
const MAX_BLUR = 8;
// What counts as the visitor's own action, so a refused video may start from it
const GESTURES = ["click", "touchend", "keydown"];

/**
 * True once the page has loaded and the browser has a quiet moment. The video is about 2 MB: on a
 * phone connection it must not compete with the page's own script, fonts and first photos.
 */
function usePageLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const go = () => {
      const done = () => setLoaded(true);
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(done, { timeout: 1500 });
      else timer = window.setTimeout(done, 200);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);
  return loaded;
}

/**
 * The brand video, fixed behind every page. Footage smaller than the screen gets softened in
 * proportion to how much the screen enlarges it: crisp on a phone, soft focus on a wide screen,
 * never visible pixels. Decorative (hidden from assistive tech); the pause button is in the navbar.
 * The veil that text reads on is not here: it belongs to the content (.page-veil), so the home
 * hero shows the video clear and everything after it stays readable at any scroll position.
 * The video joins after the page has loaded (usePageLoaded). A cover (Index.css) fades away once it
 * plays or has a frame: the video itself is never made transparent, since iOS will not start a
 * video on its own while it counts it as hidden.
 */
export default function SiteBackdrop() {
  const mode = useBackdrop();
  const loaded = usePageLoaded();
  const wrapRef = useRef(null);
  const videoRef = useRef(null);

  // Play or hold as the mode says. Starting on its own can be refused (iPhone Low Power Mode refuses
  // it for every video): then the hero shows the monogram, the pause button becomes a play button,
  // and the visitor's next tap or key starts it.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    v.muted = true;
    v.defaultMuted = true; // the muted attribute as well: iOS reads it before it lets a video play on its own
    if (mode !== "playing") {
      v.pause();
      return undefined;
    }
    let over = false; // this effect was cleaned up (mode changed, page left)
    let waiting = false;
    const stopWaiting = () => {
      if (!waiting) return;
      waiting = false;
      GESTURES.forEach((type) => document.removeEventListener(type, tryPlay, true));
      setBackdropRefused(null);
    };
    // called inside the visitor's own tap or key, so the browser counts it as theirs
    function tryPlay() {
      v.play().then(stopWaiting, (err) => {
        if (over || waiting || err?.name !== "NotAllowedError") return;
        waiting = true;
        GESTURES.forEach((type) => document.addEventListener(type, tryPlay, { capture: true, passive: true }));
        setBackdropRefused(tryPlay);
      });
    }
    // whatever started it (the autoplay attribute, a tap), once it really plays it is not refused
    v.addEventListener("playing", stopWaiting);
    tryPlay();
    return () => {
      over = true;
      v.removeEventListener("playing", stopWaiting);
      stopWaiting();
    };
  }, [mode, loaded]);

  // The softening follows the real size of the video and the screen: on load and on resize only
  useEffect(() => {
    const wrap = wrapRef.current;
    const v = videoRef.current;
    if (!wrap || !v) return undefined;
    const fit = () => {
      if (!v.videoWidth || !v.videoHeight) return;
      const s = Math.max(wrap.clientWidth / v.videoWidth, wrap.clientHeight / v.videoHeight);
      const blur = Math.min(MAX_BLUR, (s - 1) * SOFTEN);
      if (blur < 0.5) {
        wrap.style.removeProperty("--bg-blur");
        delete wrap.dataset.soft;
      } else {
        wrap.style.setProperty("--bg-blur", `${blur.toFixed(1)}px`);
        wrap.dataset.soft = "";
      }
    };
    fit();
    v.addEventListener("loadedmetadata", fit);
    window.addEventListener("resize", fit);
    return () => {
      v.removeEventListener("loadedmetadata", fit);
      window.removeEventListener("resize", fit);
    };
  }, [mode, loaded]);

  if (mode === "none") return null;
  const still = mode === "still";
  const show = () => {
    if (wrapRef.current) wrapRef.current.dataset.shown = "";
  };
  return (
    <div ref={wrapRef} className="site-backdrop" aria-hidden="true">
      {loaded && (
        <video
          ref={videoRef}
          // #t=0.1 makes every browser (iOS Safari too) paint a frame without playing
          src={`${asset(media.video.src)}${still ? "#t=0.1" : ""}`}
          muted
          loop
          playsInline
          autoPlay={mode === "playing"}
          preload={still ? "metadata" : "auto"}
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          // the cover fades away once it really plays, or once a held frame is ready
          onPlaying={show}
          onLoadedData={mode === "playing" ? undefined : show}
        />
      )}
    </div>
  );
}
