/*
 * RopePainter: a fine gold rope chain (four twisted strands) painted on a 2D canvas.
 *
 * The metal is shaded once per theme, size and pixel ratio into small sprites:
 * one period of the twist, the flash its facets throw, and the end cap.
 * A frame only stamps the twist period along the path, turned to the local direction,
 * so even a long rope is a few hundred drawImage calls.
 * Colours come from the theme tokens (--gold-4 ... --gold-hi, --chain-shadow).
 */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const RAMP_NAMES = ["--gold-4", "--gold-3", "--gold-2", "--gold-1", "--gold-hi"];
// where each token sits on the brightness scale of the metal
const RAMP_AT = [0, 0.3, 0.56, 0.8, 1];
// dark-theme gold, only for browsers that can't parse the tokens on a canvas
const FALLBACK = ["#6d4211", "#b27923", "#dfaf50", "#eed286", "#fcf2cd"];

let probe = null;
function rgb(css, fallback) {
  if (!probe) {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    probe = c.getContext("2d", { willReadFrequently: true });
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = fallback;
  if (css) probe.fillStyle = css; // ignored when the browser can't parse it
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

/** The current theme's metal, read from the tokens on <html>. `key` changes when the theme does. */
export function readTheme(root = document.documentElement) {
  const cs = getComputedStyle(root);
  const raw = RAMP_NAMES.map((n) => cs.getPropertyValue(n).trim());
  const shadow = cs.getPropertyValue("--chain-shadow").trim() || "rgba(8, 7, 5, 0.5)";
  return {
    key: `${raw.join("|")}|${shadow}`,
    ramp: raw.map((v, i) => rgb(v, FALLBACK[i])),
    core: raw[0] || FALLBACK[0],
    shadow,
  };
}

function rampColor(ramp, t, out) {
  t = clamp(t, 0, 1);
  let i = 1;
  while (i < RAMP_AT.length - 1 && t > RAMP_AT[i]) i += 1;
  const f = (t - RAMP_AT[i - 1]) / (RAMP_AT[i] - RAMP_AT[i - 1]);
  const a = ramp[i - 1];
  const b = ramp[i];
  out[0] = a[0] + (b[0] - a[0]) * f;
  out[1] = a[1] + (b[1] - a[1]) * f;
  out[2] = a[2] + (b[2] - a[2]) * f;
}

function unit(x, y, z) {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

/*
 * Light for a rope whose length runs along screen direction (dx, dy).
 * The key light sits top left, in front of the page, for every direction,
 * so a sideways rope (the festoon) is lit like the side chain and the charms.
 */
function lightFor(dx, dy) {
  const sx = -0.42;
  const sy = -0.72;
  const sz = 0.55;
  const l = unit(sx * dy - sy * dx, sx * dx + sy * dy, sz);
  const h = unit(l[0], l[1], l[2] + 1);
  // a second, softer half vector nearer the viewer: where a facet flashes
  const f = unit(l[0] * 0.55, l[1] * 0.55, l[2] + 1.6);
  return { l, h, f };
}

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/*
 * Shade a picture pixel by pixel, 3 x 3 samples each.
 * sample(u, v, out) returns false outside the metal, else fills out = [light, flash].
 */
function render(w, h, dpr, ox, oy, theme, sample) {
  const base = canvas(w, h);
  const glow = canvas(w, h);
  const lift = canvas(w, h);
  const bctx = base.getContext("2d");
  const gctx = glow.getContext("2d");
  const lctx = lift.getContext("2d");
  const bi = bctx.createImageData(w, h);
  const gi = gctx.createImageData(w, h);
  const li = lctx.createImageData(w, h);
  const col2 = [0, 0, 0];
  const SS = 3;
  const col = [0, 0, 0];
  const hi = theme.ramp[4];
  const res = [0, 0];
  for (let j = 0; j < h; j += 1) {
    for (let i = 0; i < w; i += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let r2 = 0;
      let g2 = 0;
      let b2 = 0;
      let n = 0;
      let fl = 0;
      for (let sj = 0; sj < SS; sj += 1) {
        for (let si = 0; si < SS; si += 1) {
          const u = (i + (si + 0.5) / SS) / dpr - ox;
          const v = (j + (sj + 0.5) / SS) / dpr - oy;
          if (!sample(u, v, res)) continue;
          rampColor(theme.ramp, res[0], col);
          r += col[0];
          g += col[1];
          b += col[2];
          // the same metal with light running over it
          rampColor(theme.ramp, 0.5 + 0.62 * res[0], col2);
          r2 += col2[0];
          g2 += col2[1];
          b2 += col2[2];
          fl += res[1];
          n += 1;
        }
      }
      if (!n) continue;
      const k = (j * w + i) * 4;
      const cover = n / (SS * SS);
      bi.data[k] = r / n;
      bi.data[k + 1] = g / n;
      bi.data[k + 2] = b / n;
      bi.data[k + 3] = cover * 255;
      gi.data[k] = hi[0];
      gi.data[k + 1] = hi[1];
      gi.data[k + 2] = hi[2];
      gi.data[k + 3] = clamp((fl / (SS * SS)) * 255, 0, 255);
      li.data[k] = r2 / n;
      li.data[k + 1] = g2 / n;
      li.data[k + 2] = b2 / n;
      li.data[k + 3] = cover * 255;
    }
  }
  bctx.putImageData(bi, 0, 0);
  gctx.putImageData(gi, 0, 0);
  lctx.putImageData(li, 0, 0);
  return { base, glow, lift };
}

/**
 * Sprites for one rope: width W (CSS px), pixel ratio, theme, and the screen direction
 * its length mostly runs in ([0, 1] down the page, [1, 0] across it).
 */
// How the metal takes the light (tuned by eye in both themes)
const SHADE = { amb: 0.01, dif: 0.58, env: 0.26, spec: 1.35, specPow: 45, sheen: 0.28, sheenPow: 9, groove: 0.9, edge: 0.42 };

export function makeRopeSprites({ width: W, dpr, theme, dir = [0, 1], shade = SHADE }) {
  const K = { ...SHADE, ...shade };
  const R = W / 2;
  const P = W * 0.66; // ridge spacing along the rope
  const lay = 4 * P; // each strand turns once over four ridges
  const k = lay / TAU;
  const { l, h, f } = lightFor(dir[0], dir[1]);
  const pad = 1;
  const sw = Math.ceil((W + pad * 2) * dpr);
  const sh = Math.ceil(P * 2 * dpr);

  const sample = (u, v, out) => {
    const x = u / R;
    if (x <= -1 || x >= 1) return false;
    // the grooves pinch the outline: a rope's edge is scalloped, not ruled
    const edge = (TAU * (v - k * (x < 0 ? -1 : 1) * (Math.PI / 2))) / P;
    const re = 1 - 0.1 * (0.5 - 0.5 * Math.cos(edge));
    if (Math.abs(x) >= re) return false;
    const th = Math.asin(x / re);
    const turns = (v - k * th) / P;
    const w = 2 * (turns - Math.floor(turns + 0.5)); // -1..1 across a strand, 0 on its crest
    const st = Math.sin(th);
    const ct = Math.cos(th);
    // across the strand, on the rope's surface: -k * e_theta + R * e_v
    const a = unit(-k * ct, R, k * st);
    const b = Math.asin(clamp(w, -1, 1) * 0.95);
    const cb = Math.cos(b);
    const sb = Math.sin(b);
    const n = unit(st * cb + a[0] * sb, a[1] * sb, ct * cb + a[2] * sb);
    const diff = Math.max(0, n[0] * l[0] + n[1] * l[1] + n[2] * l[2]);
    const ndh = Math.max(0, n[0] * h[0] + n[1] * h[1] + n[2] * h[2]);
    const ndf = Math.max(0, n[0] * f[0] + n[1] * f[1] + n[2] * f[2]);
    // the room reflected in the metal: bright above, dark below
    const env = 0.5 - 0.5 * clamp(2.6 * n[2] * n[1], -1, 1);
    const ao = (1 - K.groove * Math.abs(w) ** 2.4) * (1 - K.edge + K.edge * Math.sqrt(ct));
    out[0] = ao * (K.amb + K.dif * diff + K.env * env) + K.spec * ndh ** K.specPow + K.sheen * ndh ** K.sheenPow;
    out[1] = ao * Math.min(1, 1.35 * ndf ** 16);
    return true;
  };
  const strip = render(sw, sh, dpr, sw / (2 * dpr), 0, theme, sample);

  // The end cap: a short polished tube with a rounded end, a little wider than the rope
  const rc = W * 0.62;
  const len = W * 1.7;
  const cw = Math.ceil((rc * 2 + pad * 2) * dpr);
  const ch = Math.ceil((len + pad) * dpr);
  const capSample = (u, v, out) => {
    const flat = len - rc;
    let nx;
    let ny;
    if (v <= flat) {
      if (Math.abs(u) >= rc) return false;
      nx = u / rc;
      ny = 0;
    } else {
      const dv = v - flat;
      if (u * u + dv * dv >= rc * rc) return false;
      nx = u / rc;
      ny = dv / rc;
    }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const diff = Math.max(0, nx * l[0] + ny * l[1] + nz * l[2]);
    const ndh = Math.max(0, nx * h[0] + ny * h[1] + nz * h[2]);
    const env = 0.5 - 0.5 * clamp(2.6 * nz * ny, -1, 1);
    // a lip where the rope goes in, and one engraved line
    const lip = v < len * 0.14 ? 0.55 : Math.abs(v - len * 0.36) < len * 0.045 ? 0.6 : 1;
    out[0] = lip * (0.06 + 0.5 * diff + 0.36 * env) + 1.05 * ndh ** 60 + 0.2 * ndh ** 8;
    out[1] = 0;
    return true;
  };
  const cap = render(cw, ch, dpr, cw / (2 * dpr), 0, theme, capSample).base;

  const ov = 0.3 * P; // each stamp overlaps its neighbours, so no seam shows
  return {
    W,
    P,
    dpr,
    strip: strip.base,
    flash: strip.glow,
    bright: strip.lift,
    sw,
    srcY: (P / 2 - ov) * dpr,
    srcH: (P + 2 * ov) * dpr,
    cap,
    capW: cw / dpr,
    capH: ch / dpr,
    capIn: W * 0.45, // how far the cap slides over the rope's end
    core: theme.core,
    shadow: theme.shadow,
  };
}

/**
 * Stamps the rope from arc position `from` to `to`.
 * at(s, out) fills out = [x, y, tx, ty]: the point at s (in the canvas' CSS pixels, before
 * subtracting ox, oy) and the unit tangent there. The twist is anchored to s, so the
 * pattern doesn't crawl while the rope sways. Optional light: shine(i, s, tx) returns 0..1 for
 * a cut facet on ridge i catching the light; lift(s) returns 0..1 of light running over the
 * rope at s (the glint). Leave both out for a plain rope.
 */
export function drawRope(ctx, sp, { from, to, at, ox = 0, oy = 0, shine = null, lift = null, shadow = true }) {
  const { P, dpr, strip, flash, bright, sw, srcY, srcH } = sp;
  const pt = [0, 0, 0, 1];
  if (to <= from) return;

  // The core under the twist, which also throws the rope's shadow on the page
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
  ctx.beginPath();
  for (let s = from; ; s += 5) {
    const ss = Math.min(s, to);
    at(ss, pt);
    if (s === from) ctx.moveTo(pt[0], pt[1]);
    else ctx.lineTo(pt[0], pt[1]);
    if (ss >= to) break;
  }
  ctx.lineWidth = sp.W * 0.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = sp.core;
  if (shadow) {
    // shadow sizes are in device pixels: they ignore the transform
    ctx.shadowColor = sp.shadow;
    ctx.shadowBlur = 2.6 * dpr;
    ctx.shadowOffsetX = 0.8 * dpr;
    ctx.shadowOffsetY = 2 * dpr;
  }
  ctx.stroke();
  ctx.restore();

  const dw = sw / dpr;
  const dh = srcH / dpr;
  const x0 = -dw / 2;
  const y0 = -dh / 2;
  const first = Math.ceil(from / P);
  const last = Math.floor(to / P);
  for (let i = first; i <= last; i += 1) {
    const s = i * P;
    at(s, pt);
    const tx = pt[2];
    const ty = pt[3];
    // the strip's across axis goes to (ty, -tx), its length axis to (tx, ty)
    ctx.setTransform(ty * dpr, -tx * dpr, tx * dpr, ty * dpr, (pt[0] - ox) * dpr, (pt[1] - oy) * dpr);
    ctx.drawImage(strip, 0, srcY, sw, srcH, x0, y0, dw, dh);
    const up = lift ? lift(s) : 0;
    const fl = shine ? shine(i, s, tx) : 0;
    if (up > 0.02 || fl > 0.02) {
      const b = Math.min(1, up + fl * 0.55);
      if (b > 0.02) {
        ctx.globalAlpha = b;
        ctx.drawImage(bright, 0, srcY, sw, srcH, x0, y0, dw, dh);
      }
      if (fl > 0.02) {
        ctx.globalAlpha = fl > 1 ? 1 : fl;
        ctx.drawImage(flash, 0, srcY, sw, srcH, x0, y0, dw, dh);
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** The end cap at the rope's free end: point (x, y), direction (tx, ty) pointing out of the rope. */
export function drawCap(ctx, sp, x, y, tx, ty, ox = 0, oy = 0) {
  const { dpr } = sp;
  ctx.save();
  ctx.setTransform(ty * dpr, -tx * dpr, tx * dpr, ty * dpr, (x - ox) * dpr, (y - oy) * dpr);
  ctx.shadowColor = sp.shadow;
  ctx.shadowBlur = 2.4 * dpr;
  ctx.shadowOffsetX = 0.8 * dpr;
  ctx.shadowOffsetY = 1.8 * dpr;
  ctx.drawImage(sp.cap, -sp.capW / 2, -sp.capIn, sp.capW, sp.capH);
  ctx.restore();
}
