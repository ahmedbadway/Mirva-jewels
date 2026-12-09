import i18n from "../i18n/I18n.js";

const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** "350 ج.م" / "350 EGP" with Western digits (what Egyptian shoppers type and read on WhatsApp). */
export function formatPrice(value, lng = i18n.language) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return `${nf.format(value)} ${i18n.getFixedT(lng)("price.currency")}`;
}

/** Product field in the active language, falling back to Arabic. */
export function localized(field, lng = i18n.language) {
  if (!field) return "";
  return field[lng] || field.ar || "";
}
