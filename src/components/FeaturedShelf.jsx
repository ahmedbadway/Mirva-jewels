import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard.jsx";

/*
 * "Mirva's picks": pieces hanging from a draped gold chain (a festoon).
 * Each piece hangs from a ring; between rings the chain dips in a soft swag.
 * On wide screens (no horizontal scroll) the drape starts from the side chain itself,
 * so the shop literally hangs on the chain. Links are placed along each swag by arc length.
 */

const HOOK_Y = 9; // centre of the ring each piece hangs from, from the top of the track
const LINK = 0.62; // festoon links are 62% the size of the side chain's
const STEP = 15 * LINK; // distance between links along the drape

// Place links along a quadratic swag from (ax, y) to (bx, y), dipping by `sag` in the middle.
function swag(ax, bx, y, sag, links) {
  const cx = (ax + bx) / 2;
  const cy = y + 2 * sag;
  const N = 80;
  const pts = [{ t: 0, s: 0, x: ax, y }];
  for (let i = 1; i <= N; i += 1) {
    const t = i / N;
    const m = 1 - t;
    const x = m * m * ax + 2 * m * t * cx + t * t * bx;
    const py = m * m * y + 2 * m * t * cy + t * t * y;
    const prev = pts[i - 1];
    pts.push({ t, s: prev.s + Math.hypot(x - prev.x, py - prev.y), x, y: py });
  }
  const length = pts[N].s;
  const count = Math.floor(length / STEP);
  if (count < 1) return;
  const start = (length - (count - 1) * STEP) / 2;
  let j = 1;
  for (let k = 0; k < count; k += 1) {
    const s = start + k * STEP;
    while (j < N && pts[j].s < s) j += 1;
    const a = pts[j - 1];
    const b = pts[j];
    const f = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
    const t = a.t + (b.t - a.t) * f;
    const x = a.x + (b.x - a.x) * f;
    const yy = a.y + (b.y - a.y) * f;
    // tangent of the quadratic at t
    const tx = 2 * (1 - t) * (cx - ax) + 2 * t * (bx - cx);
    const ty = 2 * (1 - t) * (cy - y) + 2 * t * (y - cy);
    const angle = (Math.atan2(ty, tx) * 180) / Math.PI;
    links.push({ x, y: yy, angle });
  }
}

function layout(track) {
  const items = [...track.querySelectorAll(".shelf-item")];
  if (!items.length) return null;
  // layout offsets ignore the swing transform, so measuring mid-swing is safe
  const hooks = items.map((el) => el.offsetLeft + el.offsetWidth / 2).sort((a, b) => a - b);
  const width = track.offsetWidth;
  const spans = [];
  let joint = null;

  const scroller = track.parentElement;
  const scrolls = scroller.scrollWidth > scroller.clientWidth + 1;
  const chain = track.closest(".chain-scope")?.querySelector(".side-chain");
  if (!scrolls && chain) {
    const cx = chain.getBoundingClientRect().left + 12 - track.getBoundingClientRect().left;
    if (cx < hooks[0] - 24) spans.push([cx, hooks[0]]);
    else if (cx > hooks[hooks.length - 1] + 24) spans.push([hooks[hooks.length - 1], cx]);
    if (spans.length) joint = cx;
  }
  for (let i = 0; i < hooks.length - 1; i += 1) spans.push([hooks[i], hooks[i + 1]]);

  const links = [];
  for (const [a, b] of spans) swag(a, b, HOOK_Y, Math.min(26, (b - a) * 0.09), links);
  return { width, joint, links };
}

export default function FeaturedShelf({ items }) {
  const trackRef = useRef(null);
  const [geo, setGeo] = useState(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let last = "";
    const measure = () => {
      const next = layout(track);
      const key = next ? `${next.width}|${next.joint}|${next.links.length}|${next.links[0]?.x}` : "";
      if (key === last) return;
      last = key;
      setGeo(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    const scope = track.closest(".chain-scope");
    if (scope) ro.observe(scope);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    return () => {
      alive = false;
      ro.disconnect();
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
      <div ref={trackRef} className="shelf-track">
        {geo && (
          <svg className="festoon" width={geo.width} height="48" viewBox={`0 0 ${geo.width} 48`} aria-hidden="true" focusable="false">
            {geo.links.map((l, i) => (
              <use
                key={i}
                href={i % 2 ? "#mj-edge" : "#mj-face"}
                transform={`translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${(l.angle - 90).toFixed(2)}) scale(${LINK})`}
              />
            ))}
            {geo.joint !== null && <use href="#mj-face" transform={`translate(${geo.joint.toFixed(2)} ${HOOK_Y}) rotate(90) scale(0.8)`} />}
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
