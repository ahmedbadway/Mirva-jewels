import { useTranslation } from "react-i18next";
import { media } from "../data/Catalog.js";
import { asset } from "../utils/Images.js";

/** The owner's logo from assets/logo/: her transparent mark, or the round seal the build cuts from an opaque one. Reads on both themes. */
export default function Logo({ className = "", decorative = false, eager = false }) {
  const { t } = useTranslation();
  if (!media.logo) return null;
  return (
    <img
      src={asset(media.logo)}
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
