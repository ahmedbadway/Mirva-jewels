import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { X } from "@phosphor-icons/react";
import { reviews } from "../data/Catalog.js";
import { asset } from "../utils/Images.js";
import SmartImage from "../components/SmartImage.jsx";
import EmptyState from "../components/EmptyState.jsx";

/**
 * Real WhatsApp screenshots from assets/reviews/. No review text is ever written here.
 * Until the first screenshot is uploaded, the build fills the page with marked sample images
 * (sample: true) and the page says so in its lead and alt text.
 */
export default function ReviewsPage() {
  const { t } = useTranslation();
  const [openIdx, setOpenIdx] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (openIdx !== null && !d.open) d.showModal();
    if (openIdx === null && d.open) d.close();
  }, [openIdx]);

  const current = openIdx !== null ? reviews[openIdx] : null;
  const samples = reviews.some((r) => r.sample);
  const altFor = (n) => t(samples ? "reviews.sampleAlt" : "reviews.shotAlt", { n });

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-32">
      <header className="max-w-2xl">
        <h1 className="font-display text-[clamp(2.1rem,6vw,3.5rem)] leading-tight text-text">{t("reviews.title")}</h1>
        <p className="mt-3 text-muted">{t(samples ? "reviews.sampleLead" : "reviews.lead")}</p>
      </header>

      {reviews.length ? (
        <ul className="mt-10 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {reviews.map((r, i) => (
            <li key={r.id} className="mb-3 break-inside-avoid sm:mb-4">
              <button
                type="button"
                className="block w-full overflow-hidden rounded-card border border-line transition-transform duration-200 active:scale-[0.98]"
                onClick={() => setOpenIdx(i)}
                aria-label={t(samples ? "reviews.sampleOpen" : "reviews.open", { n: i + 1 })}
                aria-haspopup="dialog"
              >
                <SmartImage photo={r} alt={altFor(i + 1)} ratio={`${r.w} / ${r.h}`} eager={i < 4} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 280px" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 max-w-xl">
          <EmptyState />
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={current ? altFor(openIdx + 1) : undefined}
        onClose={() => setOpenIdx(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenIdx(null);
        }}
      >
        {current && (
          <div className="relative">
            <img src={asset(current.src)} alt={altFor(openIdx + 1)} width={current.w} height={current.h} className="max-h-[88dvh] w-auto rounded-card object-contain" />
            <button type="button" className="icon-btn glass absolute end-2 top-2" onClick={() => setOpenIdx(null)} aria-label={t("reviews.close")}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
