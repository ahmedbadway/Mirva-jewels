import i18n from "../i18n/I18n.js";
import Config from "../data/Config.js";
import { formatPrice } from "./Format.js";

// Messages are always written in Arabic: that is how the owner reads and confirms orders.
const MSG_LANG = "ar";

export const hasWhatsApp = () => /^\d{8,15}$/.test(String(Config.whatsapp || "").trim());

export function waLink(text) {
  if (!hasWhatsApp()) return null;
  const number = String(Config.whatsapp).trim();
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

function deliveryFee() {
  const n = Number(String(Config.deliveryFee ?? "").trim());
  return Number.isFinite(n) && n > 0 && String(Config.deliveryFee).trim() !== "" ? n : null;
}

/**
 * lines: [{ product, qty }] where product.available === true and price is a number.
 * Returns the full Arabic order message.
 */
export function cartMessage(lines) {
  const t = i18n.getFixedT(MSG_LANG);
  const price = (v) => formatPrice(v, MSG_LANG);
  const brand = Config.brandName;
  const total = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const fee = deliveryFee();

  const out = [t("wa.greeting", { brand }), ""];
  for (const { product, qty } of lines) {
    out.push(
      t("wa.line", {
        code: product.code,
        name: product.name.ar,
        qty,
        price: price(product.price),
        lineTotal: price(product.price * qty),
      }),
    );
  }
  out.push("");
  if (fee) {
    out.push(t("wa.total", { total: price(total) }));
    out.push(t("wa.shippingFee", { fee: price(fee) }));
    out.push(t("wa.grandTotal", { total: price(total + fee) }));
  } else {
    out.push(`${t("wa.total", { total: price(total) })} ${t("wa.shippingUnknown")}`);
  }
  out.push(t("wa.payment"));
  return out.join("\n");
}

export function singleProductMessage(product) {
  const t = i18n.getFixedT(MSG_LANG);
  const key = product.available ? "wa.single" : "wa.askSoldOut";
  return t(key, { brand: Config.brandName, code: product.code, name: product.name.ar, price: formatPrice(product.price, MSG_LANG) });
}

export function helloMessage() {
  return i18n.getFixedT(MSG_LANG)("wa.hello", { brand: Config.brandName });
}

export { deliveryFee };
