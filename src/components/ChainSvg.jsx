import { useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * The gold chain on Home.
 * - Threads one SVG path through every [data-charm] inside the container, in DOM order,
 *   wherever CSS placed them (edge column on phones, alternating sides on desktop,
 *   a draped row for the three steps).
 * - Drawing on scroll = changing the height of one overflow-clipped wrapper. The SVG
 *   itself sits on its own layer and is never repainted, which keeps mid-range Android smooth.
 * - Charms light (.is-lit) and section content rises (.reveal -> .is-in) once the chain reaches them.
 * - prefers-reduced-motion: the chain is drawn in full and everything is lit, no scroll listener.
 */

const TIP = 0.62; // the drawing tip sits at 62% of the viewport height
const BAIL = 8 / 84; // bail centre inside the charm box (see Charm.jsx viewBox)

function buildPath(points) {
  if (!points.length) return "";
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    let c1;
    let c2;
    if (Math.abs(dx) > Math.abs(dy) * 1.2) {
      // mostly horizontal: let it sag like a real chain between two hooks
      const sag = Math.min(90, Math.abs(dx) * 0.28);
      c1 = { x: a.x + dx * 0.3, y: a.y + sag };
      c2 = { x: a.x + dx * 0.7, y: b.y + sag };
    } else {
      // mostly vertical: a soft S, with a gentle sway when both points share a column
      const sway = Math.abs(dx) < 24 ? (i % 2 ? 1 : -1) * Math.min(26, dy * 0.06) : 0;
      c1 = { x: a.x + sway, y: a.y + dy * 0.45 };
      c2 = { x: b.x - sway, y: b.y - dy * 0.45 };
    }
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

export default function ChainSvg({ container }) {
  const clipRef = useRef(null);
  const [geo, setGeo] = useState({ w: 0, h: 0, d: "" });
  const state = useRef({ charms: [], reveals: [], top: 0, h: 0, drawn: -1, reduced: false });

  // Measure charms and reveal blocks
  useLayoutEffect(() => {
    if (!container) return undefined;
    container.classList.add("chain-on");
    let frame = 0;

    const measure = () => {
      frame = 0;
      const c = container.getBoundingClientRect();
      const charms = [...container.querySelectorAll("[data-charm]")].filter((el) => el.offsetParent !== null);
      const points = charms.map((el) => {
        const r = el.getBoundingClientRect();
        return { el, x: r.left + r.width / 2 - c.left, y: r.top - c.top + r.height * BAIL };
      });
      const reveals = [...container.querySelectorAll(".reveal")].map((el) => ({ el, y: el.getBoundingClientRect().top - c.top + 40 }));
      const top = c.top + window.scrollY;
      state.current = { ...state.current, charms: points, reveals, top, h: c.height, drawn: -1 };
      setGeo({ w: c.width, h: c.height, d: buildPath(points) });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    document.fonts?.ready.then(schedule);
    window.addEventListener("load", schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", schedule);
      cancelAnimationFrame(frame);
      container.classList.remove("chain-on");
    };
  }, [container]);

  // Draw on scroll
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const apply = () => {
      frame = 0;
      const s = state.current;
      const first = s.charms[0]?.y ?? 0;
      const drawY = s.reduced ? s.h : Math.max(first + 1, Math.min(s.h, window.scrollY + window.innerHeight * TIP - s.top));
      if (Math.abs(drawY - s.drawn) < 0.5) return;
      s.drawn = drawY;
      if (clipRef.current) clipRef.current.style.height = `${drawY}px`;
      for (const c of s.charms) c.el.classList.toggle("is-lit", c.y <= drawY);
      // reveals are one-way: once shown, they stay
      for (const r of s.reveals) if (r.y <= drawY + window.innerHeight * 0.25) r.el.classList.add("is-in");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const setMode = () => {
      state.current.reduced = mq.matches;
      state.current.drawn = -1;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (!mq.matches) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
      }
      apply();
    };

    setMode();
    mq.addEventListener("change", setMode);
    return () => {
      mq.removeEventListener("change", setMode);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // New geometry: re-apply the current scroll position
  useEffect(() => {
    state.current.drawn = -1;
    window.dispatchEvent(new Event("scroll"));
  }, [geo]);

  if (!geo.d) return null;
  const { w, h, d } = geo;

  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      {/* faint track: the full route of the chain */}
      <svg className="absolute start-0 top-0" width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
        <path d={d} stroke="var(--chain-track)" strokeWidth="1.2" />
      </svg>

      <div ref={clipRef} className="chain-clip" style={{ height: 0, width: w }}>
        <svg className="chain-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
          <defs>
            <linearGradient id="chain-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="60" y2="180" spreadMethod="reflect">
              <stop offset="0" stopColor="var(--chain-1)" />
              <stop offset="0.5" stopColor="var(--chain-2)" />
              <stop offset="1" stopColor="var(--chain-3)" />
            </linearGradient>
          </defs>
          {/* face-on links */}
          <path d={d} stroke="url(#chain-gold)" strokeWidth="5.5" strokeDasharray="8 8" strokeLinecap="round" />
          {/* hollow centres of the face-on links */}
          <path d={d} stroke="var(--surface)" strokeOpacity="0.85" strokeWidth="1.8" strokeDasharray="5 11" strokeDashoffset="-1.5" strokeLinecap="round" />
          {/* edge-on links bridging the gaps */}
          <path d={d} stroke="url(#chain-gold)" strokeWidth="2.4" strokeDasharray="6 10" strokeDashoffset="-9" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
