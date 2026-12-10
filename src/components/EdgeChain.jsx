import { useEffect, useRef } from "react";
import { drawRope, makeRopeSprites, readTheme } from "../utils/RopePainter.js";

/*
 * A fine gold rope at the edge of the inner pages (product, reviews, not found).
 * It hangs straight, so it is painted once per size and theme; the CSS reveals it
 * as you read down the page (scroll-driven, see .edge-chain in Index.css).
 */

const ROPE_W = 3.2; // CSS px

// a straight drop down the middle of the canvas, in the form drawRope walks
const straight = (cx) => (s, out) => {
  out[0] = cx;
  out[1] = s;
  out[2] = 0;
  out[3] = 1;
};

export default function EdgeChain() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    let last = "";
    const draw = () => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const theme = readTheme();
      const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
      const key = `${w}|${h}|${theme.key}|${dpr}`;
      if (key === last) return;
      last = key;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);
      const sp = makeRopeSprites({ width: ROPE_W, dpr, theme });
      drawRope(ctx, sp, { from: 0, to: h, at: straight(w / 2) });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // browser zoom changes the pixel ratio without resizing the canvas
    window.addEventListener("resize", draw, { passive: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <div className="edge-chain" aria-hidden="true">
      <div className="edge-window">
        <canvas ref={ref} className="edge-rope" />
      </div>
    </div>
  );
}
