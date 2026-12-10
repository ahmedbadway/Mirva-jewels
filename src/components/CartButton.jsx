import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { HandbagSimple } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";

/** The bag in the nav. Also the landing point of the add-to-cart flight (data-cart-target). */
export default function CartButton() {
  const { t } = useTranslation();
  const { count, open, notice } = useCart();
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (notice) setBump(notice.id);
  }, [notice]);

  return (
    <button type="button" className="icon-btn" onClick={open} aria-label={t("cart.openCount", { count })} aria-haspopup="dialog" data-cart-target="">
      <span className="grid place-items-center" data-cart-icon="">
        <HandbagSimple size={24} weight="light" aria-hidden="true" />
      </span>
      {count > 0 && (
        <span
          key={bump}
          className="bump absolute -top-0.5 -end-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-none text-on-accent"
          aria-hidden="true"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
