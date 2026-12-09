import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Plus } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";

/** Add button with a short "adding" state and an "added" confirmation. */
export default function AddToCart({ product, qty = 1, compact = false, className = "" }) {
  const { t } = useTranslation();
  const { add } = useCart();
  const [phase, setPhase] = useState("idle"); // idle | adding | added
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (!product.available || typeof product.price !== "number") {
    return (
      <button type="button" className={`btn ${compact ? "min-h-10 px-3 text-sm" : ""} ${className}`} disabled>
        {t("product.soldOut")}
      </button>
    );
  }

  const onClick = () => {
    if (phase !== "idle") return;
    setPhase("adding");
    timers.current.push(
      setTimeout(() => {
        add(product.code, qty);
        setPhase("added");
        timers.current.push(setTimeout(() => setPhase("idle"), 1400));
      }, 260),
    );
  };

  const label = phase === "adding" ? t("product.adding") : phase === "added" ? t("product.added") : t("product.add");
  return (
    <button type="button" className={`btn btn-gold ${compact ? "min-h-10 px-3 text-sm" : ""} ${className}`} onClick={onClick} aria-busy={phase === "adding"}>
      {phase === "added" ? <Check size={compact ? 16 : 20} weight="bold" aria-hidden="true" /> : <Plus size={compact ? 16 : 20} weight="bold" aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
}
