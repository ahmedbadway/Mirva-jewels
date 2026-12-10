import { useEffect, useRef } from "react";
import { media } from "../data/Catalog.js";
import { asset } from "../utils/Images.js";
import { useBackdrop } from "../utils/Backdrop.js";

// Softening per step of enlargement: a 576px-wide video on a 1440px screen (2.5x) gets 3.6px.
const SOFTEN = 2.4;
const MAX_BLUR = 8;

/**
 * The brand video, fixed behind every page. Footage smaller than the screen gets softened in
 * proportion to how much the screen enlarges it: crisp on a phone, soft focus on a wide screen,
 * never visible pixels. Decorative (hidden from assistive tech); the pause button is in the navbar.
 * The veil that text reads on is not here: it belongs to the content (.page-veil), so the home
 * hero shows the video clear and everything after it stays readable at any scroll position.
 */
export default function SiteBackdrop() {
  const mode = useBackdrop();
  const wrapRef = useRef(null);
  const videoRef = useRef(null);

  // Play or hold as the mode says. Autoplay can still be refused (iOS Low Power Mode): it rests on a frame.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    if (mode === "playing") v.play().catch(() => {});
    else v.pause();
  }, [mode]);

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
  }, [mode]);

  if (mode === "none") return null;
  const still = mode === "still";
  return (
    <div ref={wrapRef} className="site-backdrop" aria-hidden="true">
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
      />
    </div>
  );
}
