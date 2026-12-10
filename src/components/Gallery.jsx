import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import SmartImage from "./SmartImage.jsx";
import { asset, srcSet } from "../utils/Images.js";
import { GALLERY_SIZES } from "../utils/ImageSets.js";

/** Swipeable photo gallery (scroll-snap, native RTL), thumbnails and keyboard arrows. */
export default function Gallery({ photos, name }) {
  const { t } = useTranslation();
  const stripRef = useRef(null);
  const slideRefs = useRef([]);
  const [active, setActive] = useState(0);
  const total = photos.length;
  const many = total > 1;
  const stripFocus = many ? 0 : undefined;

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || total < 2) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.index));
      },
      { root: strip, threshold: 0.6 },
    );
    slideRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [total]);

  const go = (i) => {
    const idx = (i + total) % total;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slideRefs.current[idx]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" });
  };

  const onKey = (e) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") { e.preventDefault(); go(active + (rtl ? -1 : 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active + (rtl ? 1 : -1)); }
  };

  if (!total) return <SmartImage photo={null} alt={name} className="rounded-card" />;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <div
          ref={stripRef}
          className="snap-strip flex overflow-x-auto rounded-card"
          tabIndex={stripFocus}
          onKeyDown={total > 1 ? onKey : undefined}
          aria-roledescription={total > 1 ? "carousel" : undefined}
          aria-label={name}
        >
          {photos.map((p, i) => (
            <div key={p.src} ref={(el) => (slideRefs.current[i] = el)} data-index={i} className="w-full shrink-0" aria-label={t("product.photoOf", { n: i + 1, total })} role={total > 1 ? "group" : undefined}>
              <SmartImage photo={p} alt={t("product.photoAlt", { name, n: i + 1 })} eager={i === 0} sizes={GALLERY_SIZES} />
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button type="button" className="icon-btn glass absolute start-3 top-1/2 hidden -translate-y-1/2 md:inline-grid" onClick={() => go(active - 1)} aria-label={t("product.prev")}>
              <CaretLeft size={20} className="rtl:-scale-x-100" aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn glass absolute end-3 top-1/2 hidden -translate-y-1/2 md:inline-grid" onClick={() => go(active + 1)} aria-label={t("product.next")}>
              <CaretRight size={20} className="rtl:-scale-x-100" aria-hidden="true" />
            </button>
            <p className="absolute bottom-3 start-3 rounded-full bg-surface/80 px-2.5 py-1 text-xs tabular-nums text-text" aria-live="polite">
              <bdi>{t("product.photoOf", { n: active + 1, total })}</bdi>
            </p>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="rail flex gap-2 overflow-x-auto">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => go(i)}
              aria-label={t("product.showPhoto", { n: i + 1 })}
              aria-current={i === active ? "true" : undefined}
              className={`w-16 shrink-0 overflow-hidden rounded-card border-2 transition-colors duration-200 ${i === active ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              {/* the same srcset and sizes as its slide: the browser reuses that file, so each photo downloads once */}
              <img src={asset(p.src)} srcSet={srcSet(p)} sizes={GALLERY_SIZES} alt="" width="64" height="80" loading="lazy" decoding="async" className="aspect-[4/5] h-auto w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
