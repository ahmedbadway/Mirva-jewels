import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowsClockwise } from "@phosphor-icons/react";
import { asset } from "../utils/Images.js";

/*
 * Drag-to-rotate 360° viewer for products/<code>/spin/01.webp, 02.webp ...
 * - frames are drawn on a canvas (no flicker from swapping image sources)
 * - drag with inertia, arrow keys, slow auto-spin that pauses on touch and off-screen
 * - prefers-reduced-motion: no auto-spin, no inertia
 * - if a frame fails to load, onFail() switches the page back to the photo gallery
 * Rotation follows the hand, so it is not mirrored in RTL (like a physical object).
 */
const AUTO_MS_PER_FRAME = 120;
const RESUME_AFTER_MS = 2500;

export default function SpinViewer({ spin, name, onFail }) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const [loaded, setLoaded] = useState(0);
  const [hinted, setHinted] = useState(false);
  const s = useRef({ pos: 0, drawn: -1, images: [], v: 0, dragging: false, lastX: 0, lastT: 0, lastTouch: 0, visible: true, reduced: false });
  const total = spin.frames;
  const loadedRef = useRef(0);
  loadedRef.current = loaded;

  // Load frames: first one immediately, the rest right after
  useEffect(() => {
    let cancelled = false;
    const images = [];
    let count = 0;
    for (let i = 1; i <= total; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        count++;
        setLoaded(count);
        if (i === 1 || s.current.drawn === -1) draw(true);
      };
      img.onerror = () => !cancelled && onFail?.();
      img.src = asset(`${spin.base}${String(i).padStart(2, "0")}.webp`);
      images.push(img);
    }
    s.current.images = images;
    return () => {
      cancelled = true;
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
    // draw is stable (reads refs only)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin.base, total, onFail]);

  function draw(force = false) {
    const st = s.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const idx = ((Math.round(st.pos) % total) + total) % total;
    if (!force && idx === st.drawn) return;
    let img = st.images[idx];
    if (!img?.complete || !img.naturalWidth) {
      // nearest loaded frame
      img = st.images.find((im) => im.complete && im.naturalWidth);
      if (!img) return;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    st.drawn = idx;
  }

  // Canvas size follows the box
  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.clientWidth * dpr);
      canvas.height = Math.round(box.clientHeight * dpr);
      draw(true);
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => (s.current.visible = e.isIntersecting));
    io.observe(box);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // One animation loop: inertia + auto-spin
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.current.reduced = mq.matches;
    const onMq = () => (s.current.reduced = mq.matches);
    mq.addEventListener("change", onMq);
    let raf = 0;
    let prev = performance.now();
    const tick = (now) => {
      const st = s.current;
      const dt = Math.min(64, now - prev);
      prev = now;
      if (st.visible && !st.dragging) {
        if (Math.abs(st.v) > 0.002 && !st.reduced) {
          st.pos += st.v * dt;
          st.v *= Math.pow(0.94, dt / 16);
        } else if (!st.reduced && now - st.lastTouch > RESUME_AFTER_MS && loadedRef.current >= total) {
          st.pos += dt / AUTO_MS_PER_FRAME;
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMq);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  const pxPerFrame = () => (boxRef.current?.clientWidth || 300) / (total * 0.9);

  const onPointerDown = (e) => {
    const st = s.current;
    st.dragging = true;
    st.v = 0;
    st.lastX = e.clientX;
    st.lastT = performance.now();
    st.lastTouch = st.lastT;
    e.currentTarget.setPointerCapture(e.pointerId);
    setHinted(true);
  };
  const onPointerMove = (e) => {
    const st = s.current;
    if (!st.dragging) return;
    const now = performance.now();
    const dx = e.clientX - st.lastX;
    const df = -dx / pxPerFrame();
    st.pos += df;
    st.v = df / Math.max(8, now - st.lastT);
    st.lastX = e.clientX;
    st.lastT = now;
    st.lastTouch = now;
    draw();
  };
  const onPointerUp = () => {
    s.current.dragging = false;
    s.current.lastTouch = performance.now();
  };
  const onKey = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    s.current.v = 0;
    s.current.pos += e.key === "ArrowRight" ? 1 : -1;
    s.current.lastTouch = performance.now();
    draw();
  };

  const ready = loaded > 0;
  return (
    <div className="relative">
      <div
        ref={boxRef}
        className={`relative cursor-grab touch-pan-y overflow-hidden rounded-card bg-surface-2 select-none active:cursor-grabbing ${ready ? "" : "img-wait"}`}
        style={{ aspectRatio: `${spin.w} / ${spin.h}` }}
        role="img"
        aria-roledescription="360"
        aria-label={t("product.spinLabel", { name })}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKey}
      >
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <p className="glass flex items-center gap-2 rounded-full px-3 py-1.5 text-xs text-text" aria-live="polite">
          <ArrowsClockwise size={16} aria-hidden="true" />
          {loaded < total ? t("product.spinLoading") : hinted ? t("product.spinTab") : t("product.spinHint")}
        </p>
      </div>
    </div>
  );
}
