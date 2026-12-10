import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Minus, Plus, Trash, X, WhatsappLogo, WarningCircle } from "@phosphor-icons/react";
import { useCart } from "../context/CartContext.jsx";
import { Link } from "../router/HashRouter.jsx";
import { formatPrice, localized } from "../utils/Format.js";
import { cartMessage, deliveryFee, hasWhatsApp, waLink } from "../utils/WhatsApp.js";
import SmartImage from "./SmartImage.jsx";

/** Cart drawer on every page. Native <dialog>: focus trap, Esc to close, background made inert. */
export default function CartDrawer() {
  const { t, i18n } = useTranslation();
  const cart = useCart();
  const ref = useRef(null);
  const [opening, setOpening] = useState(false);
  const lng = i18n.language;
  const fee = deliveryFee();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (cart.isOpen && !d.open) d.showModal();
    if (!cart.isOpen && d.open) d.close();
  }, [cart.isOpen]);

  const canOrder = hasWhatsApp() && cart.orderableLines.length > 0;

  const order = () => {
    if (!canOrder) return;
    setOpening(true);
    const url = waLink(cartMessage(cart.orderableLines.map((l) => ({ product: l.product, qty: l.qty }))));
    window.open(url, "_blank", "noopener");
    // wa.me opens in a new tab / the app; the button returns to normal shortly after
    window.setTimeout(() => setOpening(false), 1800);
  };

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-labelledby="cart-title"
      onClose={cart.close}
      onClick={(e) => {
        if (e.target === e.currentTarget) cart.close();
      }}
    >
      <div className="glass flex h-full flex-col rounded-none border-y-0 border-e-0 sm:rounded-s-card">
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <h2 id="cart-title" className="font-display text-2xl text-text">
            {t("cart.title")}
          </h2>
          <button type="button" className="icon-btn" onClick={cart.close} aria-label={t("cart.close")}>
            <X size={22} weight="light" aria-hidden="true" />
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <p className="font-display text-xl text-text">{t("cart.empty")}</p>
            <p className="text-muted">{t("cart.emptyText")}</p>
            <Link to="/shop" className="btn btn-gold mt-3" onClick={cart.close}>
              {t("cart.browse")}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
              {cart.lines.map((line) => {
                const p = line.product;
                const name = p ? localized(p.name, lng) : `#${line.code}`;
                return (
                  <li key={line.code} className="flex gap-3 border-b border-line py-4">
                    <div className="w-20 shrink-0 overflow-hidden rounded-card">
                      <SmartImage photo={p?.photos[0]} alt={name} sizes="80px" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium leading-snug text-text">{name}</p>
                        <button type="button" className="icon-btn -me-2 -mt-2 shrink-0 text-muted" onClick={() => cart.remove(line.code)} aria-label={t("cart.remove", { name })}>
                          <Trash size={18} weight="light" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-muted">{t("shop.code", { code: line.code })}</p>
                      {line.orderable ? (
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <QtyStepper qty={line.qty} name={name} onChange={(q) => cart.setQty(line.code, q)} />
                          <p className="text-sm text-text">
                            <bdi>{formatPrice(p.price * line.qty, lng)}</bdi>
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 flex items-start gap-1.5 text-sm text-danger">
                          <WarningCircle size={18} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
                          {t("cart.unavailableItem")}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">{t("cart.subtotal")}</span>
                <span className="font-display text-2xl text-text">
                  <bdi>{formatPrice(cart.total, lng)}</bdi>
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{fee ? t("cart.shippingFee", { fee: formatPrice(fee, lng) }) : t("cart.shippingNote")}</p>
              <p className="text-sm text-muted">{t("cart.payNote")}</p>
              <button type="button" className="btn btn-gold mt-4 w-full" onClick={order} disabled={!canOrder || opening} aria-busy={opening}>
                <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
                {!hasWhatsApp() ? t("cart.notAvailable") : opening ? t("cart.opening") : t("cart.order")}
              </button>
              <button type="button" className="mx-auto mt-2 block min-h-11 px-3 text-sm text-muted underline-offset-4 hover:text-text hover:underline" onClick={cart.clear}>
                {t("cart.clear")}
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

export function QtyStepper({ qty, name, onChange, size = "sm" }) {
  const { t } = useTranslation();
  const h = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-full border border-line" role="group" aria-label={t("cart.qtyOf", { name })}>
      <button type="button" className={`grid ${h} place-items-center rounded-full text-text disabled:text-muted disabled:opacity-60`} onClick={() => onChange(qty - 1)} disabled={qty <= 1} aria-label={t("cart.decrease", { name })}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output className="min-w-7 text-center tabular-nums text-text" aria-live="polite">
        {qty}
      </output>
      <button type="button" className={`grid ${h} place-items-center rounded-full text-text`} onClick={() => onChange(qty + 1)} aria-label={t("cart.increase", { name })}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
