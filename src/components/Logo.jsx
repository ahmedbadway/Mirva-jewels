import { useTranslation } from "react-i18next";
import { media } from "../data/Catalog.js";
import { BASE, asset } from "../utils/Images.js";
import { logoSrcSet } from "../utils/ImageSets.js";

/** The owner's logo from assets/logo/: her transparent mark, or the round seal the build cuts from an opaque one. Reads on both themes. */
export default function Logo({ className = "", decorative = false, eager = false, sizes = "48px" }) {
  const { t } = useTranslation();
  if (!media.logo) return null;
  // a raster logo comes in two WebP sizes (scripts/build-products.mjs); sizes says how wide it shows
  const set = media.logoSet;
  return (
    <img
      src={asset(set ? set[512] : media.logo)}
      srcSet={set ? logoSrcSet(set, BASE) : undefined}
      sizes={set ? sizes : undefined}
      alt={decorative ? "" : t("brand.logoAlt")}
      className={className}
      width="512"
      height="512"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable="false"
    />
  );
}
