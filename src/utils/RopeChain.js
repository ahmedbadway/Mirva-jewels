import { drawCap, drawRope, makeRopeSprites, readTheme } from "./RopePainter.js";

/*
 * The living rope chain down the side of a page (Home, Shop).
 *
 * Shape: between two charms the rope lies in soft curves that alternate sides, so it runs
 * through every charm's ring as one continuous S. Below the last charm the tip has reached,
 * the free end hangs straight and swings like a pendulum.
 * Growth: the tip follows 62% of the viewport. When it reaches a charm, the charm catches it:
 * the rope snaps into the ring, settles into its curves with a spring, and the charm lights.
 * Motion: scrolling pumps the swing (scroll faster, it swings wider) and it settles about
 * 2 s after you stop; lit charms dangle in sympathy; a mouse crossing the rope plucks it.
 * Light: facets flash as the rope bends; every few seconds a glint runs down it.
 * Cost: one rAF loop that runs only while something moves. The rope is painted on canvas
 * tiles placed in the page, so they scroll natively, glued to the charms.
 * Reduced motion: the whole rope, still, every charm lit.
 * Mounted by components/SideChain.jsx; the festoon and the edge chain reuse RopePainter.
 */

const RING_Y = 7.5 / 72; // ring centre inside a station, as a share of its height
const TIP_LINE = 0.62; // the tip follows this point of the viewport
const TILE = 512; // CSS px of rope per canvas tile
const MARGIN = 360; // tiles are painted this far beyond the viewport
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function hash(i) {
  let x = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

// Per breakpoint (same as .chain-scope): rope width, curve depth, curve length, swing cap.
// The festoon and the edge chain use the same table, so every rope on the site matches.
export function ropeSize(vw) {
  if (vw < 640) return { w: 4.6, amp: 7, wave: 250, cap: 6 };
  if (vw < 1024) return { w: 5.4, amp: 9, wave: 320, cap: 9 };
  return { w: 6, amp: 11, wave: 380, cap: 12 };
}

const osc = () => ({ a: 0, v: 0 });
function spring(o, w, z, to, dt) {
  o.v += (-w * w * (o.a - to) - 2 * z * w * o.v) * dt;
  o.a += o.v * dt;
}
/** True while `o` still moves; once it is close enough it is parked exactly on `to`. */
function moves(o, to = 0, eps = 0.03) {
  if (Math.abs(o.a - to) < eps && Math.abs(o.v) < eps * 10) {
    o.a = to;
    o.v = 0;
    return false;
  }
  return true;
}
// Scrolling pushes each swing the way it already goes, like pumping a playground swing
function pump(o, k) {
  if (o.v > 1) o.v += Math.abs(k);
  else if (o.v < -1) o.v -= Math.abs(k);
  else o.v += k;
}
// Soft limit: past the cap, a swing moving outward loses half its speed
function limit(o, cap) {
  if (Math.abs(o.a) > cap && o.a * o.v > 0) o.v *= 0.5;
  const hard = cap * 1.25;
  if (o.a > hard || o.a < -hard) {
    o.a = clamp(o.a, -hard, hard);
    o.v = 0;
  }
}

/*
 * How a chain hanging free from one point swings: J0(j * sqrt(1 - v)), v = 0 at the charm,
 * 1 at the free end (j = the first two zeros of J0). The end moves most and the rope bends,
 * so it swings like a chain, not a stick. Tabulated once with the slopes.
 */
function j0(x) {
  const q = (x * x) / 4;
  let term = 1;
  let sum = 1;
  for (let k = 1; k < 26; k += 1) {
    term *= -q / (k * k);
    sum += term;
  }
  return sum;
}
const HANG_N = 64;
const HANG = [2.4048, 5.5201].map((j) => Float64Array.from({ length: HANG_N + 1 }, (_, i) => j0(j * Math.sqrt(1 - i / HANG_N))));
function hang(m, v, out) {
  const f = HANG[m];
  const x = clamp(v, 0, 1) * HANG_N;
  const i = Math.min(HANG_N - 1, Math.floor(x));
  out[0] = f[i] + (f[i + 1] - f[i]) * (x - i);
  out[1] = (f[i + 1] - f[i]) * HANG_N;
}
// When a charm catches the free end, its hanging shape becomes the span's two sine modes:
// PROJ[m][k] = 2 * integral of (mode m - v) * sin((k + 1) * pi * v)
const PROJ = [0, 1].map((m) =>
  [1, 2].map((k) => {
    let s = 0;
    for (let i = 0; i < HANG_N; i += 1) {
      const v = (i + 0.5) / HANG_N;
      const out = [0, 0];
      hang(m, v, out);
      s += (out[0] - v) * Math.sin(k * Math.PI * v);
    }
    return (2 * s) / HANG_N;
  }),
);
const LOOSE = 1.3; // the free end lies a little looser; the charm that catches it draws it in
const freshTail = () => ({ rest: osc(), m1: osc(), m2: osc(), r1: osc(), r2: osc(), lin: osc() });

function swing(station) {
  const art = station.querySelector(".station-art");
  if (!art || typeof art.animate !== "function") return;
  const d = document.documentElement.dir === "rtl" ? -1 : 1;
  const e = "cubic-bezier(0.37, 0, 0.63, 1)";
  art.animate(
    [
      { rotate: "0deg", easing: e },
      { rotate: `${9 * d}deg`, offset: 0.18, easing: e },
      { rotate: `${-6 * d}deg`, offset: 0.4, easing: e },
      { rotate: `${3.2 * d}deg`, offset: 0.6, easing: e },
      { rotate: `${-1.2 * d}deg`, offset: 0.8, easing: e },
      { rotate: "0deg" },
    ],
    { duration: 1700 },
  );
}

// The glint that runs down the rope crosses each lit charm it passes
function shimmer(station) {
  const g = station.querySelector(".glint");
  if (g && typeof g.animate === "function") {
    g.animate([{ translate: "0 0" }, { translate: "72px 0" }], { duration: 950, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }
}

export default class RopeChain {
  /**
   * host: the `.side-chain` element (absolutely placed over the rail, top of the scope).
   * scope: the `.chain-scope`; every visible `.station` in it hangs on the rope, and every
   * `[data-rope-pin]` element ties the rope that many px below its top (the festoon's joint).
   * lively: wider swings and a glint every 5-7 s; false = calmer, a glint every 8-11 s.
   */
  constructor(host, scope, { lively = true } = {}) {
    this.host = host;
    this.scope = scope;
    this.lively = lively;
    this.pins = [];
    this.segs = [];
    this.p = 0; // index of the last pin the tip has reached
    this.k = 0; // segment lookup hint
    this.tip = 0;
    this.tipV = 0;
    this.tail = freshTail();
    this.glint = null;
    this.glintTimer = 0;
    this.mu = 0; // how far scrolling has turned the facets
    this.tiles = new Map();
    this.pool = [];
    this.sp = null;
    this.dpr = 0;
    this.raf = 0;
    this.last = 0;
    this.repaint = true;
    this.sy = window.scrollY;
    this.vh = window.innerHeight;
    this.vw = window.innerWidth;
    this.tmp = [0, 0];
    this.hv = [0, 0];
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    this.static = this.reduce.matches;

    this.at = (s, out) => {
      this.shape(s, this.tmp);
      const sl = this.tmp[1];
      const n = 1 / Math.sqrt(1 + sl * sl);
      out[0] = this.cx + this.tmp[0];
      out[1] = s;
      out[2] = sl * n;
      out[3] = n;
    };
    this.shine = (i, s, tx) => {
      let a = 0;
      // about a third of the ridges carry a cut facet; bending or scrolling turns it to the light
      if (hash(i + 7919) < 0.36) {
        const c = Math.cos(hash(i) * TAU + tx * 18 + this.mu);
        if (c > 0.9) a = (this.lively ? 0.85 : 0.6) * c ** 48;
      }
      return a;
    };
    // the glint: a band of light running down the rope
    this.lift = (s) => {
      const g = this.glint;
      if (!g) return 0;
      const d = (s - g.y) / 30;
      return d > -3 && d < 3 ? 0.92 * Math.exp(-d * d) : 0;
    };

    this.frame = this.frame.bind(this);
    this.wake = this.wake.bind(this);
    this.onResize = this.onResize.bind(this);
    this.onPointer = this.onPointer.bind(this);
    this.onReduce = this.onReduce.bind(this);
    // the scroll listener only wakes the loop: no layout reads, no state changes
    window.addEventListener("scroll", this.wake, { passive: true });
    window.addEventListener("resize", this.onResize, { passive: true });
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    this.reduce.addEventListener("change", this.onReduce);
    this.mo = new MutationObserver(() => {
      this.sp = null;
      this.wake();
    });
    this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    this.ro = new ResizeObserver(() => this.measure());
    this.track();
    // the festoon ties the rope (or lets it go) by setting data-rope-pin
    this.pinMo = new MutationObserver(() => this.measure());
    this.pinMo.observe(scope, { subtree: true, attributes: true, attributeFilter: ["data-rope-pin"] });
    document.fonts?.ready.then(() => !this.dead && this.measure());

    this.measure();
    if (this.static) this.settleAll();
    else scope.setAttribute("data-chain-js", "");
    this.wake();
  }

  /** Reads the charms' rings and the rail. Runs on layout changes only, never on scroll. */
  measure() {
    if (this.dead) return;
    const { host, scope } = this;
    const rect = host.getBoundingClientRect();
    this.top = rect.top + window.scrollY;
    this.left = rect.left; // physical x: only the pointer (clientX) uses it
    this.width = host.clientWidth || 24;
    this.cx = this.width / 2;
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    const size = ropeSize(this.vw);
    if (!this.size || size.w !== this.size.w) this.sp = null;
    this.size = size;

    // layout offsets ignore transforms, so a charm mid-swing measures true
    const offset = (el) => {
      let y = 0;
      let n = el;
      while (n && n !== scope) {
        y += n.offsetTop;
        n = n.offsetParent;
      }
      return n === scope ? y : null;
    };
    const pins = [{ y: 0, el: null, sw: osc(), deg: 0 }];
    scope.querySelectorAll(".station").forEach((el) => {
      const y = el.offsetParent ? offset(el) : null;
      if (y !== null) pins.push({ y: y + el.offsetHeight * RING_Y, el, sw: osc(), deg: 0 });
    });
    scope.querySelectorAll("[data-rope-pin]").forEach((el) => {
      const y = el.offsetParent ? offset(el) : null;
      if (y !== null) pins.push({ y: y + (parseFloat(el.dataset.ropePin) || 0), el: null, sw: osc(), deg: 0 });
    });
    pins.sort((a, b) => a.y - b.y);
    const end = pins[pins.length - 1].y;

    // segments: curves that alternate sides and pass through each ring as one S
    const segs = [];
    let sign = 1;
    for (let k = 0; k < pins.length - 1; k += 1) {
      const y0 = pins[k].y;
      const L = Math.max(1, pins[k + 1].y - y0);
      const n = Math.max(1, Math.round(L / size.wave));
      const f1 = clamp(1.45 * Math.sqrt(320 / L), 0.6, 2.1); // longer spans swing slower
      segs.push({ y0, y1: y0 + L, L, n, sign, A: sign * Math.min(size.amp, L * 0.03), w1: TAU * f1, w2: TAU * f1 * 2.15, rest: osc(), m1: osc(), m2: osc(), snap: osc() });
      if (n % 2) sign = -sign;
    }

    // keep the motion going through a re-measure when the charms are the same
    const same = this.segs.length === segs.length && this.pins.length === pins.length;
    if (same) {
      segs.forEach((s, k) => Object.assign(s, { rest: this.segs[k].rest, m1: this.segs[k].m1, m2: this.segs[k].m2, snap: this.segs[k].snap }));
      pins.forEach((pin, k) => Object.assign(pin, { sw: this.pins[k].sw, deg: this.pins[k].deg }));
    } else {
      this.pins.forEach((pin) => pin.el && (pin.el.style.transform = ""));
    }
    this.pins = pins;
    this.segs = segs;
    this.end = end;
    this.k = 0;
    host.style.height = `${Math.ceil(end + 40)}px`;
    if (this.static) this.tip = end;
    this.tip = Math.min(this.tip, end);
    // no catching animation for a new layout: charms above the tip simply hang there
    if (!same) this.settleAt(this.tip);
    else if (this.p > pins.length - 1) this.p = pins.length - 1;
    this.repaint = true;
    this.wake();
  }

  /** Watch the scope and the rows in it now. The shop filter swaps rows: call this, then measure(). */
  track() {
    if (this.dead) return;
    this.ro.disconnect();
    this.ro.observe(this.scope);
    this.scope.querySelectorAll(".chain-row").forEach((n) => this.ro.observe(n));
  }

  /** Put the tip at `tip`, with the rope above it at rest: no catching, no swings. */
  settleAt(tip) {
    const { pins, segs } = this;
    this.tip = clamp(tip, 0, this.end);
    this.tipV = 0;
    let p = 0;
    while (p + 1 < pins.length && pins[p + 1].y <= this.tip + 0.5) p += 1;
    this.p = p;
    segs.forEach((s, k) => {
      s.rest.a = k < p ? s.A : 0;
      s.rest.v = 0;
      for (const o of [s.m1, s.m2, s.snap]) {
        o.a = 0;
        o.v = 0;
      }
    });
    this.tail = freshTail();
    if (segs[p]) this.tail.rest.a = LOOSE * segs[p].A;
    pins.forEach((pin, k) => pin.el && this.light(pin.el, k <= p, false));
    this.repaint = true;
  }

  /** Static: the whole rope, every charm lit, nothing moves. */
  settleAll() {
    this.settleAt(this.end);
    this.pins.forEach((pin) => {
      if (!pin.el) return;
      pin.sw.a = 0;
      pin.sw.v = 0;
      pin.deg = 0;
      pin.el.style.transform = "";
    });
    this.glint = null;
  }

  light(el, on, animate = true) {
    if (on) {
      if (el.hasAttribute("data-lit")) return;
      el.setAttribute("data-lit", "");
      if (animate && !el.hasAttribute("data-swung")) {
        el.setAttribute("data-swung", "");
        swing(el);
      }
    } else el.removeAttribute("data-lit");
  }

  // ---------- shape ----------

  pinOff(k) {
    return k > 0 ? this.segs[k - 1].snap.a : 0;
  }

  /** out = [offset from the rail's centre, slope dx/dy] of the rope at y (px from the scope's top). */
  shape(y, out) {
    const { pins, p } = this;
    if (p === 0 || y >= pins[p].y) {
      this.tailShape(y, out);
      return;
    }
    let k = this.k;
    if (k >= p) k = p - 1;
    while (k > 0 && y < this.segs[k].y0) k -= 1;
    while (k < p - 1 && y >= this.segs[k].y1) k += 1;
    this.k = k;
    const s = this.segs[k];
    const u = (y - s.y0) / s.L;
    const a = Math.PI * u;
    const top = this.pinOff(k);
    out[0] = top * (1 - u) + s.snap.a * u + s.rest.a * Math.sin(s.n * a) + s.m1.a * Math.sin(a) + s.m2.a * Math.sin(2 * a);
    out[1] = (s.snap.a - top + Math.PI * (s.rest.a * s.n * Math.cos(s.n * a) + s.m1.a * Math.cos(a) + 2 * s.m2.a * Math.cos(2 * a))) / s.L;
  }

  tailShape(y, out) {
    const t = this.tail;
    const y0 = this.pins[this.p].y;
    const d = y - y0;
    const ell = Math.max(1, this.tip - y0);
    let off = this.pinOff(this.p);
    let sl = 0;
    // the curves of the span the tip is growing along (plus what a released span still holds)
    const s = this.segs[this.p];
    if (s) {
      const c = (Math.PI * d) / s.L;
      off += t.rest.a * Math.sin(s.n * c) + t.r1.a * Math.sin(c) + t.r2.a * Math.sin(2 * c) + (t.lin.a * d) / s.L;
      sl += ((t.rest.a * s.n * Math.cos(s.n * c) + t.r1.a * Math.cos(c) + 2 * t.r2.a * Math.cos(2 * c)) * Math.PI + t.lin.a) / s.L;
    }
    // the swing of a chain hanging free from the last charm
    const hv = this.hv;
    hang(0, d / ell, hv);
    off += t.m1.a * hv[0];
    sl += (t.m1.a * hv[1]) / ell;
    hang(1, d / ell, hv);
    off += t.m2.a * hv[0];
    sl += (t.m2.a * hv[1]) / ell;
    out[0] = off;
    out[1] = sl;
  }

  // ---------- catching and releasing ----------

  catchPin(j) {
    const s = this.segs[j - 1];
    const t = this.tail;
    // the rope keeps the shape it had a moment ago, then the springs take it into the ring
    this.tailShape(this.pins[j].y, this.tmp);
    s.snap.a = this.tmp[0];
    s.snap.v = t.m1.v + t.m2.v + t.lin.v;
    s.rest.a = t.rest.a;
    s.rest.v = t.rest.v;
    s.m1.a = t.r1.a + t.m1.a * PROJ[0][0] + t.m2.a * PROJ[1][0];
    s.m1.v = t.r1.v + t.m1.v * PROJ[0][0] + t.m2.v * PROJ[1][0] + s.sign * (this.lively ? 34 : 16);
    s.m2.a = t.r2.a + t.m1.a * PROJ[0][1] + t.m2.a * PROJ[1][1];
    s.m2.v = t.r2.v + t.m1.v * PROJ[0][1] + t.m2.v * PROJ[1][1];
    // a new free end starts below this charm, already in its curves
    const next = this.segs[j];
    this.tail = freshTail();
    this.tail.m1.v = t.m1.v * 0.3;
    if (next) this.tail.rest.a = LOOSE * next.A;
    this.p = j;
    const pin = this.pins[j];
    if (pin.el) {
      this.light(pin.el, true);
      pin.sw.v += s.sign * (this.lively ? 60 : 30);
    }
  }

  releasePin(j) {
    const s = this.segs[j - 1];
    const t = freshTail();
    // the span becomes the free end again, exactly as it lies; then it loosens and hangs
    t.rest.a = s.rest.a;
    t.rest.v = s.rest.v;
    t.r1.a = s.m1.a;
    t.r1.v = s.m1.v;
    t.r2.a = s.m2.a;
    t.r2.v = s.m2.v;
    t.lin.a = s.snap.a - this.pinOff(j - 1);
    t.lin.v = s.snap.v;
    this.tail = t;
    for (const o of [s.rest, s.m1, s.m2, s.snap]) {
      o.a = 0;
      o.v = 0;
    }
    this.p = j - 1;
    const pin = this.pins[j];
    if (pin.el) this.light(pin.el, false);
  }

  // ---------- motion ----------

  physics(dt, ds) {
    const S = this.size;
    const gain = this.lively ? 0.2 : 0.11;
    const decay = this.lively ? 1.25 : 1.9; // how fast a swing dies, per second
    const steps = Math.ceil(dt / 0.008);
    const h = dt / steps;
    let moving = false;

    // 1. the tip follows 62% of the viewport, with a little weight
    const target = clamp(this.sy - this.top + this.vh * TIP_LINE, 0, this.end);
    // a jump (a link to a section further down, opened or tapped) lands at once:
    // swinging every charm on the way in a fraction of a second would read as a glitch
    if (Math.abs(target - this.tip) > this.vh * 1.5) this.settleAt(target);
    if (this.tip !== target || this.tipV) {
      for (let i = 0; i < steps; i += 1) {
        this.tipV += (324 * (target - this.tip) - 36 * this.tipV) * h;
        this.tip += this.tipV * h;
      }
      if (Math.abs(target - this.tip) < 0.25 && Math.abs(this.tipV) < 3) {
        this.tip = target;
        this.tipV = 0;
      }
      this.tip = clamp(this.tip, 0, this.end);
      moving = true;
    }
    const pins = this.pins;
    while (this.p + 1 < pins.length && pins[this.p + 1].y <= this.tip + 0.5) this.catchPin(this.p + 1);
    while (this.p > 0 && pins[this.p].y > this.tip + 0.5) this.releasePin(this.p);

    // 2. the spans between charms: scrolling pumps them, springs settle them
    const kick = ds * gain;
    const lo = this.sy - this.top - this.vh;
    const hi = this.sy - this.top + 2 * this.vh;
    for (let k = 0; k < this.p; k += 1) {
      const s = this.segs[k];
      if (s.y1 < lo || s.y0 > hi) continue;
      if (kick) {
        pump(s.m1, kick * s.sign);
        pump(s.m2, -kick * s.sign * 0.45);
      }
      for (let i = 0; i < steps; i += 1) {
        spring(s.m1, s.w1, decay / s.w1, 0, h);
        spring(s.m2, s.w2, decay / s.w2, 0, h);
        spring(s.rest, 13, 0.42, s.A, h);
        spring(s.snap, 16, 0.5, 0, h);
      }
      limit(s.m1, S.cap);
      limit(s.m2, S.cap * 0.45);
      // bitwise |, so every oscillator gets parked when it is done
      if (moves(s.m1) | moves(s.m2) | moves(s.rest, s.A) | moves(s.snap)) moving = true;
    }

    // 3. the free end: a chain hanging from the last charm reached, lying in the curves ahead
    const t = this.tail;
    const ell = this.tip - pins[this.p].y;
    const ahead = this.segs[this.p];
    if (ell > 1) {
      const w1 = clamp(1.2 * Math.sqrt(5940 / Math.max(ell, 40)), 2.6, 12); // longer hangs swing slower
      const w2 = w1 * 2.295;
      const sign = this.p % 2 ? 1 : -1;
      if (kick) {
        pump(t.m1, kick * sign);
        pump(t.m2, -kick * sign * 0.4);
      }
      const loose = ahead ? LOOSE * ahead.A : 0;
      for (let i = 0; i < steps; i += 1) {
        spring(t.m1, w1, decay / w1, 0, h);
        spring(t.m2, w2, decay / w2, 0, h);
        spring(t.rest, 9, 0.5, loose, h);
        spring(t.r1, 8, 0.55, 0, h);
        spring(t.r2, 8, 0.55, 0, h);
        spring(t.lin, 8, 0.55, 0, h);
      }
      // a short end can't swing wide: it would kink at the charm
      const cap = Math.min(S.cap + 2, 0.12 * ell);
      limit(t.m1, cap);
      limit(t.m2, cap * 0.5);
      if (moves(t.m1) | moves(t.m2) | moves(t.rest, loose) | moves(t.r1) | moves(t.r2) | moves(t.lin)) moving = true;
    }

    // 4. charms dangle in sympathy with the rope through their ring
    for (let j = 1; j < pins.length; j += 1) {
      const pin = pins[j];
      if (!pin.el || pin.y < lo || pin.y > hi) continue;
      let slope = 0;
      if (j <= this.p) {
        const s = this.segs[j - 1];
        const above = (s.snap.a - this.pinOff(j - 1) - Math.PI * (s.m1.a - 2 * s.m2.a)) / s.L;
        let below;
        if (j < this.p) {
          const b = this.segs[j];
          below = (b.snap.a - s.snap.a + Math.PI * (b.m1.a + 2 * b.m2.a)) / b.L;
        } else {
          below = ell > 1 ? (t.m1.a * HANG[0][1] * HANG_N + t.m2.a * HANG[1][1] * HANG_N) / ell : 0;
          if (ahead) below += (Math.PI * (t.r1.a + 2 * t.r2.a) + t.lin.a) / ahead.L;
        }
        slope = (above + below) / 2;
      }
      const to = clamp(-slope * 57.3 * 0.9, -6, 6);
      for (let i = 0; i < steps; i += 1) spring(pin.sw, 7, 0.18, to, h);
      if (moves(pin.sw, to, 0.02)) moving = true;
      const deg = Math.round(pin.sw.a * 100) / 100;
      if (deg !== pin.deg) {
        pin.deg = deg;
        pin.el.style.transform = deg ? `rotate(${deg}deg)` : "";
      }
    }

    // 5. light
    this.mu += Math.abs(ds) * 0.004;
    const g = this.glint;
    if (g) {
      g.t += dt;
      const k = g.t / g.dur;
      if (k >= 1) this.glint = null;
      else {
        const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        const y = g.from + (g.to - g.from) * e;
        for (const pin of pins) if (pin.el && pin.y > g.y && pin.y <= y && pin.el.hasAttribute("data-lit")) shimmer(pin.el);
        g.y = y;
        moving = true;
      }
    }
    return moving;
  }

  startGlint() {
    const top = Math.max(0, this.sy - this.top + 40);
    if (this.static || this.tip - top < 160) {
      this.idle();
      return;
    }
    this.glint = { t: 0, y: top - 60, from: top - 60, to: this.tip + 30, dur: clamp((this.tip - top) / 650, 1, 1.7) };
    this.wake();
  }

  /** Nothing moves: in a few seconds a glint runs down the rope. */
  idle() {
    if (this.static || this.glintTimer || this.dead) return;
    const [a, b] = this.lively ? [5000, 7000] : [8000, 11000];
    this.glintTimer = window.setTimeout(
      () => {
        this.glintTimer = 0;
        if (document.visibilityState === "visible" && !this.raf) this.startGlint();
        else this.idle();
      },
      a + Math.random() * (b - a),
    );
  }

  // ---------- painting ----------

  sprites() {
    const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    this.sp = makeRopeSprites({ width: this.size.w, dpr, theme: readTheme() });
    if (dpr !== this.dpr) {
      this.dpr = dpr;
      for (const cv of [...this.tiles.values(), ...this.pool]) this.sizeTile(cv);
    }
    this.repaint = true;
  }

  sizeTile(cv) {
    cv.width = Math.max(1, Math.round(this.width * this.dpr));
    cv.height = Math.round(TILE * this.dpr);
    cv.w = this.width;
  }

  paint(all) {
    const top = this.sy - this.top;
    const a = Math.max(0, Math.floor((top - MARGIN) / TILE));
    const b = Math.floor(Math.min(top + this.vh + MARGIN, this.tip + 60) / TILE);
    for (const [i, cv] of this.tiles) {
      if (i >= a && i <= b) continue;
      cv.hidden = true;
      this.tiles.delete(i);
      this.pool.push(cv);
    }
    for (let i = a; i <= b; i += 1) {
      let cv = this.tiles.get(i);
      if (!cv) {
        cv = this.pool.pop();
        if (!cv) {
          cv = document.createElement("canvas");
          cv.className = "rope-tile";
          cv.ctx = cv.getContext("2d");
          this.sizeTile(cv);
          this.host.appendChild(cv);
        }
        cv.hidden = false;
        cv.style.top = `${i * TILE}px`;
        this.tiles.set(i, cv);
        cv.fresh = true;
      }
      if (cv.w !== this.width) this.sizeTile(cv);
      if (all || cv.fresh) {
        this.paintTile(cv, i);
        cv.fresh = false;
      }
    }
  }

  paintTile(cv, i) {
    const { ctx } = cv;
    const sp = this.sp;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const y0 = i * TILE;
    const from = Math.max(0, y0 - 16);
    const to = Math.min(this.tip, y0 + TILE + 16);
    if (to > from) drawRope(ctx, sp, { from, to, at: this.at, oy: y0, shine: this.static ? null : this.shine, lift: this.static ? null : this.lift });
    // the free end wears a cap; at the clasp it disappears into the ring
    const tip = this.tip;
    if (tip > 2 && tip < this.end - 1 && tip > y0 - 30 && tip < y0 + TILE + 30) {
      const pt = [0, 0, 0, 1];
      this.at(tip, pt);
      drawCap(ctx, sp, pt[0], pt[1], pt[2], pt[3], 0, y0);
    }
  }

  // ---------- loop and events ----------

  wake() {
    if (!this.raf && !this.dead) this.raf = window.requestAnimationFrame(this.frame);
  }

  frame(now) {
    this.raf = 0;
    const dt = this.last ? Math.min(0.05, Math.max(0.001, (now - this.last) / 1000)) : 1 / 60;
    this.last = now;
    const sy = window.scrollY;
    const ds = clamp(sy - this.sy, -150, 150);
    this.sy = sy;
    if (!this.sp) this.sprites();
    const moving = this.static ? false : this.physics(dt, ds);
    this.paint(moving || this.repaint);
    this.repaint = false;
    if (moving) this.wake();
    else {
      this.last = 0;
      this.idle();
    }
  }

  onResize() {
    this.vh = window.innerHeight;
    const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    if (dpr !== this.dpr) this.sp = null;
    if (window.innerWidth !== this.vw) this.measure();
    else this.wake();
  }

  onReduce() {
    this.static = this.reduce.matches;
    if (this.static) {
      this.scope.removeAttribute("data-chain-js");
      this.settleAll();
    } else this.scope.setAttribute("data-chain-js", "");
    this.wake();
  }

  /** A mouse crossing the rope plucks it, like a string. */
  onPointer(e) {
    if (this.static || e.pointerType !== "mouse" || !this.fine.matches) return;
    // pointer and canvas coordinates are physical, whatever the page direction
    const x = e.clientX - this.left - this.cx;
    const y = e.clientY + window.scrollY - this.top;
    const prev = this.ptr;
    this.ptr = { x, y, t: e.timeStamp };
    if (!prev || Math.abs(x) > 44 || y < 0 || y > this.tip) return;
    this.shape(y, this.tmp);
    const off = this.tmp[0];
    if ((prev.x - off) * (x - off) > 0) return;
    const vx = clamp(((x - prev.x) / Math.max(4, e.timeStamp - prev.t)) * 1000, -1600, 1600);
    if (y >= this.pins[this.p].y) {
      const ell = Math.max(40, this.tip - this.pins[this.p].y);
      const v = (y - this.pins[this.p].y) / ell;
      hang(0, v, this.hv);
      this.tail.m1.v += vx * 0.06 * this.hv[0];
      hang(1, v, this.hv);
      this.tail.m2.v += vx * 0.04 * this.hv[0];
    } else {
      const s = this.segs[this.k];
      const u = (y - s.y0) / s.L;
      s.m1.v += vx * 0.05 * Math.sin(Math.PI * u);
      s.m2.v += vx * 0.03 * Math.sin(2 * Math.PI * u);
    }
    this.wake();
  }

  destroy() {
    this.dead = true;
    if (this.raf) window.cancelAnimationFrame(this.raf);
    window.clearTimeout(this.glintTimer);
    window.removeEventListener("scroll", this.wake);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onPointer);
    this.reduce.removeEventListener("change", this.onReduce);
    this.mo.disconnect();
    this.pinMo.disconnect();
    this.ro.disconnect();
    for (const cv of [...this.tiles.values(), ...this.pool]) cv.remove();
    this.tiles.clear();
    this.pool = [];
    this.pins.forEach((pin) => pin.el && (pin.el.style.transform = ""));
    this.scope.removeAttribute("data-chain-js");
  }
}
