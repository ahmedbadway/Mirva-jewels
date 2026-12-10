import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, HandbagSimple, Plus } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";
import { localized } from "../utils/Format.js";
import { asset } from "../utils/Images.js";
import { flyToCart } from "../utils/Fly.js";

/**
 * Add to cart. The piece flies from its photo (the nearest [data-fly-source] inside the
 * nearest [data-fly-scope]) into the bag, and is added when it lands.
 * compact: the round gold button on cards. Otherwise: the gold bar on the product page.
 */
export default function AddToCart({ product, qty = 1, compact = false, className = "" }) {
  const { t, i18n } = useTranslation();
  const { add } = useCart();
  const [phase, setPhase] = useState("idle"); // idle | adding | added
  const timers = useRef([]);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const list = timers.current;
    return () => {
      alive.current = false;
      list.forEach(clearTimeout);
    };
  }, []);

  const name = localized(product.name, i18n.language);

  if (!product.available || typeof product.price !== "number") {
    if (compact) return <span className="text-sm font-semibold text-muted">{t("product.soldOut")}</span>;
    return (
      <button type="button" className={`btn ${className}`} disabled>
        {t("product.soldOut")}
      </button>
    );
  }

  const onClick = (e) => {
    if (phase !== "idle") return;
    setPhase("adding");
    const scope = e.currentTarget.closest("[data-fly-scope]");
    const photo = product.photos[0];
    flyToCart({
      from: scope?.querySelector("[data-fly-source]"),
      src: photo ? asset(photo.srcSm || photo.src) : "",
      onLand: () => {
        add(product.code, qty);
        if (!alive.current) return;
        setPhase("added");
        timers.current.push(setTimeout(() => alive.current && setPhase("idle"), 1400));
      },
    });
  };

  if (compact) {
    return (
      <button
        type="button"
        className={`btn-add ${className}`}
        data-phase={phase}
        onClick={onClick}
        aria-busy={phase === "adding"}
        aria-label={t("product.addNamed", { name })}
      >
        <Plus className="i-add" size={18} weight="bold" aria-hidden="true" />
        <Check className="i-done" size={18} weight="bold" aria-hidden="true" />
      </button>
    );
  }

  const label = phase === "adding" ? t("product.adding") : phase === "added" ? t("product.added") : t("product.add");
  return (
    <button type="button" className={`btn btn-gold ${className}`} onClick={onClick} aria-busy={phase === "adding"}>
      {phase === "added" ? <Check size={20} weight="bold" aria-hidden="true" /> : <HandbagSimple size={20} weight="bold" aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
}
