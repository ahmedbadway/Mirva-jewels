import { useTranslation } from "react-i18next";

/** Shows the OTHER language, in its own script. No flags. */
export default function LangSwitch({ className = "" }) {
  const { t, i18n } = useTranslation();
  const next = i18n.language === "ar" ? "en" : "ar";
  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(next)}
      lang={next}
      aria-label={t("lang.switchLabel")}
      className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold text-text transition-colors duration-200 hover:text-accent ${className}`}
    >
      {t("lang.switch")}
    </button>
  );
}
