import i18n from "../i18n/I18n.js";

const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** { amount: "350", currency: "ج.م" }, or null when there is no price. Western digits (what Egyptian shoppers type and read on WhatsApp). */
export function priceParts(value, lng = i18n.language) {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return { amount: nf.format(value), currency: i18n.getFixedT(lng)("price.currency") };
}

/** "350 ج.م" / "350 EGP". */
export function formatPrice(value, lng = i18n.language) {
  const p = priceParts(value, lng);
  return p ? `${p.amount} ${p.currency}` : "";
}

/** Product field in the active language, falling back to Arabic. */
export function localized(field, lng = i18n.language) {
  if (!field) return "";
  return field[lng] || field.ar || "";
}
