import {
  Scene,
  OrthographicCamera,
  WebGLRenderer,
  InstancedMesh,
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  MeshBasicMaterial,
  Mesh,
  ShapeGeometry,
  Shape,
  Path,
  PlaneGeometry,
  PMREMGenerator,
  BoxGeometry,
  SphereGeometry,
  CanvasTexture,
  TextureLoader,
  Color,
  Matrix4,
  ACESFilmicToneMapping,
  BackSide,
  Group,
  DirectionalLight,
  TorusGeometry,
} from "three";
import G from "./glyphs.json";

/*
 * The gold chain: real 3D links (three.js) drawn on one canvas over the page.
 * It follows a list of waypoints in page pixels, passes in front of and behind the letters of each
 * heading (it finds the crossings from the letter outlines), and behind the pieces (alpha masks).
 * Its free end follows the scroll and the whole chain sways with it.
 */

const mix = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  sm = (x) => {
    x = cl(x);
    return x * x * (3 - 2 * x);
  };
// one oval link lying in the XY plane, long axis X, unit = px
function linkGeo(L, W, r, M, N) {
  const a = L / 2 - r,
    b = W / 2 - r,
    f = a - b,
    P = [],
    per = 4 * f + 2 * Math.PI * b;
  for (let i = 0; i < M; i++) {
    let s = (i / M) * per,
      x,
      y;
    const h = Math.PI * b;
    if (s < 2 * f) {
      x = -f + s;
      y = -b;
    } else if ((s -= 2 * f) < h) {
      const t = -Math.PI / 2 + s / b;
      x = f + b * Math.cos(t);
      y = b * Math.sin(t);
    } else if ((s -= h) < 2 * f) {
      x = f - s;
      y = b;
    } else {
      s -= 2 * f;
      const t = Math.PI / 2 + s / b;
      x = -f + b * Math.cos(t);
      y = b * Math.sin(t);
    }
    P.push([x, y]);
  }
  const p = [],
    n = [],
    id = [];
  for (let i = 0; i < M; i++) {
    const A = P[(i + M - 1) % M],
      B = P[(i + 1) % M];
    let tx = B[0] - A[0],
      ty = B[1] - A[1];
    const l = Math.hypot(tx, ty);
    tx /= l;
    ty /= l;
    for (let j = 0; j < N; j++) {
      const q = (j / N) * Math.PI * 2,
        c = Math.cos(q),
        s = Math.sin(q);
      const nx = ty * c,
        ny = -tx * c;
      n.push(nx, ny, s);
      p.push(P[i][0] + nx * r, P[i][1] + ny * r, s * r);
      const a = i * N + j,
        b = ((i + 1) % M) * N + j,
        a2 = i * N + ((j + 1) % N),
        b2 = ((i + 1) % M) * N + ((j + 1) % N);
      id.push(a, b, a2, b, b2, a2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new Float32BufferAttribute(n, 3));
  g.setIndex(id);
  return g;
}
function studio() {
  const s = new Scene();
  const add = (w, h, d, x, y, z, c, i) => {
    const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  s.add(
    new Mesh(
      new BoxGeometry(40, 40, 40),
      new MeshBasicMaterial({ color: new Color("#a58358").multiplyScalar(0.62), side: BackSide }),
    ),
  );
  add(9, 3, 0.2, -6, 11, 8, "#fff6e6", 9);
  add(3, 12, 0.2, -13, 1, 5, "#ffeccc", 5);
  add(2, 14, 0.2, 13, -2, 6, "#fff1da", 6);
  add(12, 1.2, 0.2, 3, -12, 7, "#ffd9a0", 3);
  add(4, 4, 0.2, 4, 5, 15, "#fffaf0", 3.2);
  add(10, 7, 0.2, 0, -3, 17, "#1a1008", 0.5);
  return s;
}
const MAX = 900;
export class Chain {
  constructor(cv) {
    this.cv = cv;
    const r = (this.r = new WebGLRenderer({
      canvas: cv,
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    }));
    r.setClearColor(0, 0);
    r.toneMapping = ACESFilmicToneMapping;
    r.toneMappingExposure = 1.02;
    this.sc = new Scene();
    this.cam = new OrthographicCamera(0, 1, 0, 1, -500, 500);
    this.cam.position.z = 0;
    const pm = new PMREMGenerator(r);
    this.sc.environment = pm.fromScene(studio(), 0.015).texture;
    this.dl = new DirectionalLight("#fff3dc", 1.6);
    this.sc.add(this.dl);
    this.mat = new MeshStandardMaterial({
      color: new Color(1, 0.7, 0.27),
      metalness: 1,
      roughness: 0.17,
      envMapIntensity: 1.12,
    });
    this.occM = new MeshBasicMaterial({ colorWrite: false, side: 2 });
    this.occ = [];
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"),
      g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [o, a] of [
      [0, 1],
      [0.3, 0.72],
      [0.6, 0.26],
      [1, 0],
    ])
      g.addColorStop(o, `rgba(255,255,255,${a})`);
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    this.shM = new MeshBasicMaterial({
      color: "#000",
      map: new CanvasTexture(c),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: 2,
      toneMapped: false,
    });
    this.sh = new InstancedMesh(new PlaneGeometry(1, 1), this.shM, MAX);
    this.sh.frustumCulled = false;
    this.sh.renderOrder = -1;
    this.sc.add(this.sh);
    this.end = new Group();
    this.sc.add(this.end);
    this.occG = {};
    this.head = 0;
    this.v = 0;
    this.sway = 0;
    this.sv = 0;
    this.pts = null;
    this.M = new Matrix4();
    this.tl = 1e9;
  }
  size(W, H, dpr) {
    this.W = W;
    this.H = H;
    this.u = cl((W / 390) * 1, 0.92, 1.5) * (W > 700 ? 1.02 : 1);
    this.over = Math.round(H * 0.18);
    this.r.setPixelRatio(dpr);
    this.r.setSize(W, H + 2 * this.over);
    const u = this.u,
      L = 20 * u,
      w = 13.4 * u,
      q = 2.05 * u;
    this.pitch = L - 4 * q + 0.6 * u;
    this.sc.remove(this.mesh);
    this.mesh?.dispose();
    this.mesh = new InstancedMesh(linkGeo(L, w, q, 26, W > 700 ? 9 : 8), this.mat, MAX);
    this.mesh.frustumCulled = false;
    this.mesh.setColorAt(0, new Color(1, 1, 1));
    this.sc.add(this.mesh);
    this.end.clear();
    const a = new Mesh(new TorusGeometry(6.6 * u, 1.9 * u, 10, 30), this.mat);
    const b = new Mesh(new SphereGeometry(7.6 * u, 28, 20), this.mat);
    b.position.y = 15.5 * u;
    const cap = new Mesh(new TorusGeometry(2.6 * u, 1.3 * u, 8, 18), this.mat);
    cap.position.y = 7.8 * u;
    this.end.add(a, b, cap);
  }
  // W: waypoints [{x,y,z,k}] in page px; auto runs decided against glyph polygons
  build(way, glyphs, figs = []) {
    const P = way,
      n = P.length;
    if (n < 2) {
      this.pts = null;
      return;
    }
    const X = [],
      Y = [],
      Z = [],
      K = [],
      AU = [];
    const g = (i) => P[cl(i, 0, n - 1)];
    for (let i = 0; i < n - 1; i++) {
      const a = g(i - 1),
        b = g(i),
        c = g(i + 1),
        d = g(i + 2),
        D = (p, q) => Math.max(1e-3, Math.pow(Math.hypot(p.x - q.x, p.y - q.y), 0.5));
      const t0 = 0,
        t1 = D(a, b),
        t2 = t1 + D(b, c),
        t3 = t2 + D(c, d);
      const m = Math.max(4, Math.ceil(Math.hypot(b.x - c.x, b.y - c.y) / 5));
      for (let j = 0; j < m; j++) {
        const t = mix(t1, t2, j / m),
          f = (k) => {
            const A1 = mix(a[k], b[k], (t - t0) / (t1 - t0)),
              A2 = mix(b[k], c[k], (t - t1) / (t2 - t1)),
              A3 = mix(c[k], d[k], (t - t2) / (t3 - t2)),
              B1 = mix(A1, A2, (t - t0) / (t2 - t0)),
              B2 = mix(A2, A3, (t - t1) / (t3 - t1));
            return mix(B1, B2, (t - t1) / (t2 - t1));
          };
        X.push(f("x"));
        Y.push(f("y"));
        Z.push(mix(b.z, c.z, sm(j / m)));
        K.push(mix(b.k, c.k, sm(j / m)));
        AU.push(b.g && b.g === c.g ? b.g : 0);
      }
    }
    // resample to 4px
    const R = { x: [], y: [], z: [], k: [], g: [] };
    let acc = 0;
    R.x.push(X[0]);
    R.y.push(Y[0]);
    R.z.push(Z[0]);
    R.k.push(K[0]);
    R.g.push(AU[0]);
    const st = 4;
    for (let i = 1; i < X.length; i++) {
      let l = Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]),
        o = st - acc;
      while (o <= l) {
        const t = o / l;
        R.x.push(mix(X[i - 1], X[i], t));
        R.y.push(mix(Y[i - 1], Y[i], t));
        R.z.push(mix(Z[i - 1], Z[i], t));
        R.k.push(mix(K[i - 1], K[i], t));
        R.g.push(AU[i]);
        o += st;
      }
      acc = l - (o - st);
    }
    const N = R.x.length,
      zt = new Float32Array(N).fill(NaN);
    for (const gl of glyphs) {
      const inside = (x, y) => {
        const o = G[gl.k],
          s = o.w / gl.w,
          px = (x - gl.x) * s,
          py = (y - gl.y) * s;
        let c = false;
        for (const pg of o.p)
          for (const r of pg)
            for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
              if (
                r[i + 1] > py !== r[j + 1] > py &&
                px < ((r[j] - r[i]) * (py - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]
              )
                c = !c;
            }
        return c;
      };
      let runs = [],
        on = -1,
        hw = 5 * this.u;
      const idx = [];
      for (let i = 0; i < N; i++) if (R.g[i] === gl.id) idx.push(i);
      if (!idx.length) continue;
      const i0 = idx[0],
        i1 = idx.at(-1);
      for (let i = i0; i <= i1; i++) {
        const a = cl(i - 1, 0, N - 1),
          b = cl(i + 1, 0, N - 1);
        let tx = R.x[b] - R.x[a],
          ty = R.y[b] - R.y[a];
        const l = Math.hypot(tx, ty) || 1;
        tx /= l;
        ty /= l;
        const ins = [0, -hw, hw].some((q) => inside(R.x[i] - ty * q, R.y[i] + tx * q));
        if (ins && on < 0) on = i;
        if ((!ins || i === i1) && on >= 0) {
          runs.push([on, i]);
          on = -1;
        }
      }
      const mg = [];
      for (const q of runs) {
        const l = mg.at(-1);
        if (l && (q[0] - l[1]) * st < 11 * this.u) l[1] = q[1];
        else mg.push([...q]);
      }
      let s = gl.s || 1;
      const zz = 11 * this.u,
        keys = [[i0, R.z[i0] * 0]];
      for (const q of mg) {
        keys.push([q[0], s * zz], [q[1], s * zz]);
        s = -s;
      }
      for (let i = i0; i <= i1; i++) {
        let j = keys.findIndex((q) => q[0] > i);
        if (j < 0) {
          zt[i] = keys.at(-1)[1];
          continue;
        }
        const A = keys[Math.max(0, j - 1)],
          B = keys[j];
        zt[i] = mix(A[1], B[1], sm((i - A[0]) / (B[0] - A[0] || 1)));
      }
      for (let i = i0; i <= i1; i++) {
        const e = (Math.min(i - i0, i1 - i) * st) / 30;
        zt[i] = mix(R.z[i], zt[i], sm(e));
      }
    }
    for (let i = 0; i < N; i++) if (!isNaN(zt[i])) R.z[i] = zt[i];
    const pad = 5 * this.u,
      zb = -15 * this.u,
      hide = new Uint8Array(N);
    for (const f of figs)
      for (let i = 0; i < N; i++)
        if (R.x[i] > f.x - pad && R.x[i] < f.x + f.w + pad && R.y[i] > f.y - pad && R.y[i] < f.y + f.h + pad)
          hide[i] = 1;
    const D = new Float32Array(N).fill(1e6);
    for (let i = 0; i < N; i++) D[i] = hide[i] ? 0 : i ? D[i - 1] + st : 1e6;
    for (let i = N - 2; i >= 0; i--) D[i] = Math.min(D[i], D[i + 1] + st);
    for (let i = 0; i < N; i++) {
      const a = 1 - sm(D[i] / (60 * this.u));
      R.z[i] = mix(R.z[i], zb, a);
      if (D[i] < 40 * this.u) R.k[i] *= mix(1, 0.35, 1 - D[i] / (40 * this.u));
    }
    this.st = st;
    this.N = N;
    this.pts = R;
    this.len = (N - 1) * st;
    const my = (this.my = new Float32Array(N));
    let m = -1e9;
    for (let i = 0; i < N; i++) my[i] = m = Math.max(m, R.y[i]);
    this.tl = 1e9;
  }
  at(Y) {
    let a = 0,
      b = this.N - 1;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      this.my[m] <= Y ? (a = m) : (b = m - 1);
    }
    return a * this.st;
  }
  target(sy, max) {
    const Y = sy + this.H * 0.74,
      w = this.H * 0.2;
    let s = 0;
    for (let i = -4; i <= 4; i++) s += this.at(Y + (w * i) / 4);
    s /= 9;
    if (sy >= max - 4) return this.len;
    const e = sm((sy - (max - this.H * 0.35)) / (this.H * 0.35));
    return mix(s, this.len, e);
  }
  setOcc(list) {
    // [{key,x,y,w,h,k?}]
    for (const o of this.occ) o.visible = false;
    list.forEach((o) => {
      let m = this.occ.find((q) => q.userData.key === o.key);
      if (!m) {
        let g;
        if (o.k) {
          const q = (this.occG[o.k] ??= new ShapeGeometry(
            G[o.k].p.map((pg) => {
              const mk = (C, r) => {
                const s = new C();
                for (let i = 0; i < r.length; i += 2) i ? s.lineTo(r[i], r[i + 1]) : s.moveTo(r[i], r[i + 1]);
                return s;
              };
              const s = mk(Shape, pg[0]);
              s.holes = pg.slice(1).map((r) => mk(Path, r));
              return s;
            }),
          ));
          g = q;
        } else g = new PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
        m = new Mesh(
          g,
          o.tex
            ? new MeshBasicMaterial({
                colorWrite: false,
                side: 2,
                alphaMap: this.load(o.tex),
                alphaTest: 0.5,
              })
            : this.occM,
        );
        m.renderOrder = -5;
        m.frustumCulled = false;
        m.userData.key = o.key;
        this.sc.add(m);
        this.occ.push(m);
      }
      m.visible = true;
      m.position.set(o.x, o.y, 0);
      const s = o.k ? o.w / G[o.k].w : 1;
      m.scale.set(o.k ? s : o.w, o.k ? s : o.h, 1);
    });
  }
  load(u) {
    this.txs ??= {};
    return (this.txs[u] ??= (() => {
      let ok;
      const p = new Promise((r) => (ok = r)),
        t = new TextureLoader().load(u, ok, 0, ok);
      t.flipY = false;
      t.ready = p;
      return t;
    })());
  }
  /** Loads a mask ahead of the first frame, so the chain is not drawn over the piece. */
  pre(u) {
    this.tx = this.load(u).ready;
  }
  clearOcc() {
    for (const o of this.occ) this.sc.remove(o);
    this.occ = [];
  }
  step(dt, sy, vel, max, ev = 9) {
    if (!this.pts) return;
    const T = this.target(sy, max);
    const w = T > this.head ? 5.2 : 6;
    const lim = this.H * (ev < 2.8 ? 0.5 + ev * 0.12 : 5);
    let d = (T - this.head) * w;
    d = cl(d, -lim * 2, lim);
    const far = Math.abs(T - this.head) > this.H * 4;
    if (far && ev > 2.8) this.head += (T - this.head) * (1 - Math.exp(-dt * 9));
    else {
      this.v += (d - this.v) * (1 - Math.exp(-dt * 10));
      this.head = cl(this.head + this.v * dt, 0, this.len);
    }
    const tg = cl((vel / this.H) * 9, -1, 1);
    this.sv += ((tg - this.sway) * 46 - this.sv * 5.2) * dt;
    this.sway += this.sv * dt;
  }
  draw(t, sy) {
    const R = this.pts,
      top = sy - this.over,
      bot = sy + this.H + this.over;
    this.cam.top = top;
    this.cam.bottom = bot;
    this.cam.left = 0;
    this.cam.right = this.W;
    this.cam.updateProjectionMatrix();
    this.dl.position.set(Math.sin(sy * 0.003 + t * 0.35) * 3, -3, 4);
    let c = 0;
    const u = this.u,
      m = this.M,
      e = m.elements,
      ms = this.mesh,
      sh = this.sh,
      col = (this._c ??= new Color()),
      se = (this._m ??= new Matrix4()),
      q = se.elements;
    if (R) {
      const nl = Math.floor(this.head / this.pitch),
        N = this.N,
        st = this.st,
        amp = Math.min(26, this.W * 0.05) * u,
        s1 = this.sway;
      const pos = (s, o) => {
        const f = cl(s / st, 0, N - 1.001),
          i = f | 0,
          a = f - i,
          y = mix(R.y[i], R.y[i + 1], a),
          k = mix(R.k[i], R.k[i + 1], a);
        o.x =
          mix(R.x[i], R.x[i + 1], a) +
          k *
            amp *
            (0.34 * Math.sin(y * 0.0062 - t * 0.95) +
              s1 * Math.sin(y * 0.0052 + 1.1) +
              s1 * 0.35 * Math.sin(y * 0.011 - t * 3));
        o.y = y + k * 5 * Math.sin(R.x[i] * 0.013 + t * 0.8);
        o.z = mix(R.z[i], R.z[i + 1], a);
        return o;
      };
      const A = (this._a ??= {}),
        B = (this._b ??= {}),
        O = (this._o ??= {});
      for (let i = 0; i <= nl && c < MAX; i++) {
        const s = this.head - i * this.pitch;
        const yi = R.y[Math.min(N - 1, (s / st) | 0)];
        if (yi < top - 40 || yi > bot + 40) continue;
        const roll = i & 1 ? 1 : 0;
        pos(s - this.pitch * 0.5, A);
        pos(s + this.pitch * 0.5, B);
        pos(s, O);
        let tx = B.x - A.x,
          ty = B.y - A.y,
          tz = B.z - A.z;
        const l = Math.hypot(tx, ty, tz) || 1;
        tx /= l;
        ty /= l;
        tz /= l;
        // side = t x z ; then roll ±45° so both sets of links read
        let sx = ty,
          sy2 = -tx,
          l2 = Math.hypot(sx, sy2) || 1;
        sx /= l2;
        sy2 /= l2;
        const ux = sy2 * tz - 0 * ty,
          uy = 0 * tx - sx * tz,
          uz = sx * ty - sy2 * tx;
        const an = (roll ? 1 : -1) * 0.785 + 0.22 * Math.sin(s * 0.013 + t * 0.6),
          ca = Math.cos(an),
          sa = Math.sin(an);
        const nx = sx * ca + ux * sa,
          ny = sy2 * ca + uy * sa,
          nz = uz * sa,
          bx = -sx * sa + ux * ca,
          by = -sy2 * sa + uy * ca,
          bz = uz * ca;
        e[0] = tx;
        e[1] = ty;
        e[2] = tz;
        e[4] = nx;
        e[5] = ny;
        e[6] = nz;
        e[8] = bx;
        e[9] = by;
        e[10] = bz;
        e[12] = O.x;
        e[13] = O.y;
        e[14] = O.z;
        ms.setMatrixAt(c, m);
        const dk = mix(0.62, 1, sm((O.z + 10 * u) / (14 * u)));
        col.setRGB(dk, dk, dk);
        ms.setColorAt(c, col);
        const h = 7 * u + Math.max(0, O.z) * 0.35,
          sz = (26 + Math.max(0, O.z) * 0.5) * u;
        q[0] = sz * tx;
        q[1] = sz * ty;
        q[4] = -sz * ty;
        q[5] = sz * tx;
        q[10] = 1;
        q[12] = O.x + h * 0.55;
        q[13] = O.y + h * 1.25;
        q[14] = O.z > 2 ? 1.5 : O.z - 9 * u;
        sh.setMatrixAt(c, se);
        c++;
      }
      pos(this.head, O);
      pos(this.head - 14, A);
      const an = Math.atan2(O.y - A.y, O.x - A.x) - Math.PI / 2,
        ds = cl(1 - this.head / 60);
      this.end.position.set(O.x + Math.cos(an + 1.571) * 6.5 * u, O.y + Math.sin(an + 1.571) * 6.5 * u, O.z);
      this.end.rotation.z = an;
      this.end.visible = ds < 1;
    } else this.end.visible = false;
    ms.count = sh.count = c;
    ms.instanceMatrix.needsUpdate = sh.instanceMatrix.needsUpdate = true;
    ms.instanceColor.needsUpdate = true;
    this.cv.style.transform = `translate3d(0,${top}px,0)`;
    this.r.render(this.sc, this.cam);
  }
}
