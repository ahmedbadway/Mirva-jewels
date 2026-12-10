import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard.jsx";
import { drawRope, makeRopeSprites, readTheme } from "../utils/RopePainter.js";
import { ropeSize } from "../utils/RopeChain.js";

/*
 * "Mirva's picks": pieces hanging from a draped gold rope (a festoon).
 * Each piece hangs from a ring; between rings the rope dips in a soft swag.
 * On wide screens (no horizontal scroll) the drape starts from the side rope itself and is tied
 * to it with a ring, so the shop literally hangs on the chain; `data-rope-pin` tells the side
 * rope where the tie is. The festoon is painted once per layout and theme; the pieces sway once.
 */

const HOOK_Y = 9; // centre of the ring each piece hangs from, from the top of the track
const LINK = 0.62; // the bails' rings, relative to a full chain link
const HEIGHT = 48; // the festoon canvas, CSS px

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// A quadratic swag from (ax, y) to (bx, y), dipping by `sag` in the middle, read by arc length:
// at(s, out) fills out = [x, y, tangent x, tangent y], the way drawRope walks a path.
function swag(ax, bx, y, sag) {
  const cx = (ax + bx) / 2;
  const cy = y + 2 * sag;
  const N = 64;
  const pts = [{ t: 0, s: 0, x: ax, y }];
  for (let i = 1; i <= N; i += 1) {
    const t = i / N;
    const m = 1 - t;
    const x = m * m * ax + 2 * m * t * cx + t * t * bx;
    const py = m * m * y + 2 * m * t * cy + t * t * y;
    const prev = pts[i - 1];
    pts.push({ t, s: prev.s + Math.hypot(x - prev.x, py - prev.y), x, y: py });
  }
  let j = 1;
  const at = (s, out) => {
    while (j < N && pts[j].s < s) j += 1;
    while (j > 1 && pts[j - 1].s > s) j -= 1;
    const a = pts[j - 1];
    const b = pts[j];
    const f = b.s > a.s ? clamp((s - a.s) / (b.s - a.s), 0, 1) : 0;
    const t = a.t + (b.t - a.t) * f;
    out[0] = a.x + (b.x - a.x) * f;
    out[1] = a.y + (b.y - a.y) * f;
    const tx = 2 * (1 - t) * (cx - ax) + 2 * t * (bx - cx);
    const ty = 2 * (1 - t) * (cy - y) + 2 * t * (y - cy);
    const l = Math.hypot(tx, ty) || 1;
    out[2] = tx / l;
    out[3] = ty / l;
  };
  return { length: pts[N].s, at };
}

// Where the pieces hang and, on wide screens, where the drape meets the side rope.
// Measured geometry: x runs from the track's left edge, whatever the page direction.
function layout(track) {
  const items = [...track.querySelectorAll(".shelf-item")];
  if (!items.length) return null;
  // layout offsets ignore the swing transform, so measuring mid-swing is safe
  const hooks = items.map((el) => el.offsetLeft + el.offsetWidth / 2).sort((a, b) => a - b);
  const width = track.offsetWidth;
  const spans = [];
  let joint = null;

  const scroller = track.parentElement;
  // ask the CSS, not scrollWidth alone: the festoon canvas itself overflows the track at the joint
  const scrolls = getComputedStyle(scroller).overflowX !== "visible" && scroller.scrollWidth > scroller.clientWidth + 1;
  const chain = track.closest(".chain-scope")?.querySelector(".side-chain");
  if (!scrolls && chain) {
    const r = chain.getBoundingClientRect();
    const cx = r.left + r.width / 2 - track.getBoundingClientRect().left;
    if (cx < hooks[0] - 24) spans.push([cx, hooks[0]]);
    else if (cx > hooks[hooks.length - 1] + 24) spans.push([hooks[hooks.length - 1], cx]);
    if (spans.length) joint = cx;
  }
  for (let i = 0; i < hooks.length - 1; i += 1) spans.push([hooks[i], hooks[i + 1]]);
  return { width, joint, spans };
}

function paint(cv, { width, spans }, theme, dpr, ropeW) {
  // the canvas reaches past the track only for the joint, which lies in the rail
  const lo = Math.min(0, ...spans.map((s) => s[0]));
  const hi = Math.max(width, ...spans.map((s) => s[1]));
  const minX = lo < 0 ? lo - 12 : 0;
  const maxX = hi > width ? hi + 12 : width;
  // measured geometry, so physical left is right here
  cv.style.left = `${minX}px`;
  cv.style.width = `${maxX - minX}px`;
  cv.width = Math.round((maxX - minX) * dpr);
  cv.height = Math.round(HEIGHT * dpr);
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  const sp = makeRopeSprites({ width: ropeW, dpr, theme, dir: [1, 0] });
  for (const [a, b] of spans) {
    const path = swag(a, b, HOOK_Y, Math.min(26, (b - a) * 0.09));
    drawRope(ctx, sp, { from: 0, to: path.length, at: path.at, ox: minX });
  }
}

export default function FeaturedShelf({ items }) {
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const [joint, setJoint] = useState(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const cv = canvasRef.current;
    if (!track || !cv) return undefined;
    let last = "";
    const draw = () => {
      const geo = layout(track);
      if (!geo) return;
      setJoint(geo.joint === null ? null : Math.round(geo.joint * 10) / 10);
      const theme = readTheme();
      const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
      // a little finer than the side rope: it hangs in front, nearer the pieces
      const ropeW = ropeSize(window.innerWidth).w * 0.86;
      const key = `${geo.width}|${geo.spans.map((s) => s.join(",")).join(";")}|${theme.key}|${dpr}|${ropeW}`;
      if (key === last) return;
      last = key;
      paint(cv, geo, theme, dpr, ropeW);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(track);
    const scope = track.closest(".chain-scope");
    if (scope) ro.observe(scope);
    // a theme switch repaints the metal; a language switch moves the side rope across
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "dir"] });
    let alive = true;
    document.fonts?.ready.then(() => alive && draw());
    return () => {
      alive = false;
      ro.disconnect();
      mo.disconnect();
    };
  }, [items]);

  // The pieces sway once as the shelf comes into view
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const d = document.documentElement.dir === "rtl" ? -1 : 1;
        const e = "cubic-bezier(0.37, 0, 0.63, 1)";
        track.querySelectorAll(".shelf-item").forEach((el, i) => {
          if (typeof el.animate !== "function") return;
          el.animate(
            [
              { rotate: "0deg", easing: e },
              { rotate: `${2.6 * d}deg`, offset: 0.2, easing: e },
              { rotate: `${-1.8 * d}deg`, offset: 0.45, easing: e },
              { rotate: `${1 * d}deg`, offset: 0.68, easing: e },
              { rotate: `${-0.4 * d}deg`, offset: 0.86, easing: e },
              { rotate: "0deg" },
            ],
            { duration: 1500, delay: i * 90 },
          );
        });
      },
      { threshold: 0.35 },
    );
    io.observe(track);
    return () => io.disconnect();
  }, []);

  return (
    <div className="shelf-scroller">
      <div ref={trackRef} className="shelf-track" data-rope-pin={joint === null ? undefined : HOOK_Y}>
        <canvas ref={canvasRef} className="festoon" aria-hidden="true" />
        {joint !== null && (
          // the ring that ties the festoon to the side rope; measured geometry, so physical left
          <svg
            className="festoon-tie"
            viewBox="-10 -10 20 20"
            width="20"
            height="20"
            style={{ left: `${joint - 10}px`, top: `${HOOK_Y - 10}px` }}
            aria-hidden="true"
            focusable="false"
          >
            <use href="#mj-face" transform={`rotate(90) scale(${LINK})`} />
          </svg>
        )}
        <ul className="shelf-list">
          {items.map((p) => (
            <li key={p.code} className="shelf-item">
              <svg className="hang-bail" viewBox="0 0 20 46" width="20" height="46" aria-hidden="true" focusable="false">
                <use href="#mj-edge" transform="translate(10 24) scale(0.6 0.95)" />
                <use href="#mj-face" transform={`translate(10 ${HOOK_Y}) scale(${LINK})`} />
                <rect x="3.5" y="37" width="13" height="6" rx="3" fill="url(#mj-metal)" />
              </svg>
              <ProductCard product={p} sizes="240px" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
