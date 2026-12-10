import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";
import { productsByCode } from "../data/Catalog.js";
import { localized } from "../utils/Format.js";

/** "Added to cart" confirmation, announced to screen readers. */
export default function Toast() {
  const { t, i18n } = useTranslation();
  const { notice, open } = useCart();
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    setShown(notice);
    const id = window.setTimeout(() => setShown(null), 2600);
    return () => window.clearTimeout(id);
  }, [notice]);

  const product = shown ? productsByCode.get(shown.code) : null;
  const text = product ? t("cart.added", { name: localized(product.name, i18n.language) }) : "";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div role="status" aria-live="polite" className="contents">
        <div
          className="toast glass pointer-events-auto flex max-w-md items-center gap-3 rounded-card py-2.5 ps-4 pe-2"
          data-show={shown ? "true" : "false"}
          aria-hidden={shown ? undefined : "true"}
        >
          <CheckCircle size={22} weight="fill" className="shrink-0 text-accent" aria-hidden="true" />
          <span className="text-sm text-text">{text}</span>
          <button type="button" className="btn btn-bezel min-h-10 px-4 py-1.5 text-sm" onClick={open} tabIndex={shown ? 0 : -1}>
            {t("cart.open")}
          </button>
        </div>
      </div>
    </div>
  );
}
