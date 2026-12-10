import { WhatsappLogo } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { helloMessage, waLink } from "../utils/WhatsApp.js";
import Logo from "./Logo.jsx";

/** Shown until the owner adds review screenshots to assets/reviews/. Writes no review text. */
export default function EmptyState({ compact = false }) {
  const { t } = useTranslation();
  const href = waLink(helloMessage());
  return (
    <div className={`pane flex flex-col items-center gap-3 rounded-card text-center ${compact ? "p-6" : "px-6 py-14"}`}>
      <Logo className={compact ? "h-12 w-12 opacity-80" : "h-16 w-16 opacity-80"} sizes={compact ? "48px" : "64px"} decorative />
      <p className="font-display text-xl text-text">{t("reviews.emptyTitle")}</p>
      <p className="max-w-sm text-muted">{t("reviews.emptyText")}</p>
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-bezel mt-2">
          <WhatsappLogo size={20} weight="fill" className="text-accent" aria-hidden="true" />
          {t("reviews.emptyCta")}
          <span className="sr-only">{t("contact.opens")}</span>
        </a>
      )}
    </div>
  );
}
