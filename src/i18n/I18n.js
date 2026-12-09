import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ar from "./ar.json";
import en from "./en.json";
import { writeStore } from "../utils/Storage.js";

export const LANG_KEY = "mirva.lang";

function applyDocumentLanguage(lng) {
  const root = document.documentElement;
  root.lang = lng;
  root.dir = lng === "ar" ? "rtl" : "ltr";
  const t = i18n.getFixedT(lng);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", t("meta.description"));
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", t("meta.description"));
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", t("meta.title"));
  const ogLocale = document.querySelector('meta[property="og:locale"]');
  if (ogLocale) ogLocale.setAttribute("content", lng === "ar" ? "ar_EG" : "en_US");
}

i18n.use(initReactI18next).init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  // The inline script in index.html already picked the language before paint.
  lng: document.documentElement.lang === "en" ? "en" : "ar",
  fallbackLng: "ar",
  interpolation: { escapeValue: false },
  returnNull: false,
});

applyDocumentLanguage(i18n.language);
i18n.on("languageChanged", (lng) => {
  applyDocumentLanguage(lng);
  writeStore(LANG_KEY, lng);
});

export default i18n;
