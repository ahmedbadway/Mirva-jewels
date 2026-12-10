/*
 * Add-to-cart flight: a round copy of the photo arcs from the product into the bag,
 * then the bag nudges along the direction it was hit and sends out one gold ring.
 * Arc and timing follow the "Add to basket" pattern by motion.dev on 21st.dev
 * (quadratic arc, ease-in curve [0.74, 0.18, 0.93, 0.69], shrink to bag size, fade at the very end),
 * rebuilt with the Web Animations API so it runs off React and needs no library.
 */

const EASE = [0.74, 0.18, 0.93, 0.69];
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

/** CSS cubic-bezier as a function of time (0..1) -> progress (0..1). */
function cubicBezier(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  const x = (t) => ((ax * t + bx) * t + cx) * t;
  const y = (t) => ((ay * t + by) * t + cy) * t;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = u;
    for (let i = 0; i < 30; i += 1) {
      const v = x(t);
      if (Math.abs(v - u) < 1e-5) break;
      if (v < u) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return y(t);
  };
}
const ease = cubicBezier(...EASE);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Bag reaction: a nudge in the travel direction plus one expanding ring. */
function hitBag(target, ux, uy) {
  const icon = target.querySelector("[data-cart-icon]") || target;
  icon.animate(
    [
      { translate: "0 0", scale: "1" },
      { translate: `${(ux * 3).toFixed(2)}px ${(uy * 3).toFixed(2)}px`, scale: "1.14", offset: 0.28 },
      { translate: `${(-ux).toFixed(2)}px ${(-uy).toFixed(2)}px`, scale: "0.97", offset: 0.62 },
      { translate: "0 0", scale: "1" },
    ],
    { duration: 520, easing: OUT },
  );
  const ring = document.createElement("span");
  ring.className = "cart-ping";
  ring.setAttribute("aria-hidden", "true");
  target.appendChild(ring);
  const a = ring.animate(
    [
      { scale: "1", opacity: 0.8 },
      { scale: "2.2", opacity: 0 },
    ],
    { duration: 500, easing: OUT },
  );
  a.onfinish = () => ring.remove();
  a.oncancel = () => ring.remove();
}

/**
 * Fly `src` from the element `from` to the cart button, then call `onLand` (which adds to the cart,
 * so the badge counts up as the piece arrives). Falls back to calling `onLand` at once.
 */
export function flyToCart({ from, src, onLand }) {
  const target = document.querySelector("[data-cart-target]");
  if (!from || !target || !src || reducedMotion() || typeof document.body.animate !== "function") {
    onLand();
    return;
  }
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width || b.bottom < 0) {
    onLand();
    return;
  }

  // start from the visible middle of the photo, end in the middle of the bag
  const top = Math.max(a.top, 0);
  const bottom = Math.min(a.bottom, window.innerHeight);
  const p0 = { x: a.left + a.width / 2, y: bottom > top ? (top + bottom) / 2 : a.top + a.height / 2 };
  const p1 = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;

  // control point off to the side of the straight line, always bowing upward
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const bow = len * 0.32;
  const c = { x: (p0.x + p1.x) / 2 + nx * bow, y: (p0.y + p1.y) / 2 + ny * bow };

  const frames = [];
  const steps = 32;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const t = ease(u);
    const m = 1 - t;
    const x = m * m * p0.x + 2 * m * t * c.x + t * t * p1.x;
    const y = m * m * p0.y + 2 * m * t * c.y + t * t * p1.y;
    frames.push({
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 - 0.65 * t).toFixed(3)})`,
      opacity: u < 0.95 ? 1 : (1 - u) / 0.05,
      offset: u,
    });
  }

  const flyer = document.createElement("div");
  flyer.className = "fly";
  flyer.setAttribute("aria-hidden", "true");
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.decoding = "async";
  flyer.appendChild(img);
  document.body.appendChild(flyer);

  img.animate([{ scale: "0.6" }, { scale: "1" }], { duration: 160, easing: OUT });
  const duration = Math.min(820, Math.max(520, 480 + len * 0.25));
  const flight = flyer.animate(frames, { duration, easing: "linear", fill: "forwards" });

  let landed = false;
  const land = (hit) => {
    if (landed) return;
    landed = true;
    flyer.remove();
    onLand();
    if (hit) hitBag(target, dx / len, dy / len);
  };
  flight.onfinish = () => land(true);
  flight.oncancel = () => land(false);
}
