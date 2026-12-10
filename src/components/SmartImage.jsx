import { useState } from "react";
import { useTranslation } from "react-i18next";
import { asset, srcSet } from "../utils/Images.js";
import Logo from "./Logo.jsx";

/**
 * Image with a locked shape (aspect-ratio + object-fit), a shimmer while it loads,
 * and an on-brand fallback block if the file is missing. Never a broken-image icon.
 */
export default function SmartImage({ photo, alt, sizes = "(max-width: 768px) 50vw, 25vw", eager = false, ratio = "4 / 5", className = "", imgClassName = "" }) {
  const { t } = useTranslation();
  const [state, setState] = useState(photo ? "loading" : "error");

  return (
    <div className={`relative overflow-hidden ${state === "loading" ? "img-wait" : ""} ${className}`} style={{ aspectRatio: ratio }}>
      {state !== "error" && photo && (
        <img
          src={asset(photo.src)}
          srcSet={srcSet(photo)}
          sizes={sizes}
          alt={alt}
          width={photo.w}
          height={photo.h}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "auto"}
          onLoad={() => setState("ready")}
          onError={() => setState("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,scale] duration-700 ease-out-soft ${state === "ready" ? "opacity-100" : "opacity-0"} ${imgClassName}`}
        />
      )}
      {state === "error" && (
        <div role="img" aria-label={alt || t("image.fallback")} className="absolute inset-0 grid place-items-center bg-surface-2">
          <Logo className="h-14 w-14 opacity-50" decorative />
        </div>
      )}
    </div>
  );
}
