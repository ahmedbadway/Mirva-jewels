import { useState } from "react";
import { useTranslation } from "react-i18next";
import { applyTheme, currentTheme } from "../utils/Theme.js";

/**
 * A faceted stone: dark mode shows it as a deep stone with a gold rim,
 * light mode fills it with champagne gold. The facets turn as it switches.
 */
export default function ThemeToggle({ className = "" }) {
  const { t } = useTranslation();
  const [theme, setTheme] = useState(currentTheme);
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      aria-label={isDark ? t("theme.toLight") : t("theme.toDark")}
      title={isDark ? t("theme.toLight") : t("theme.toDark")}
      onClick={() => {
        const next = isDark ? "light" : "dark";
        applyTheme(next);
        setTheme(next);
      }}
    >
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
        <g style={{ transformOrigin: "16px 16px", transition: "rotate 420ms var(--ease-out)", rotate: isDark ? "0deg" : "45deg" }}>
          <path
            d="M16 3 L27 12 L16 29 L5 12 Z"
            fill={isDark ? "var(--surface-3)" : "var(--accent)"}
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinejoin="round"
            style={{ transition: "fill 300ms var(--ease-out)" }}
          />
          <path d="M5 12 H27 M16 3 L11 12 L16 29 M16 3 L21 12 L16 29" fill="none" stroke={isDark ? "var(--accent)" : "var(--on-accent)"} strokeOpacity="0.7" strokeWidth="1" />
        </g>
      </svg>
    </button>
  );
}
