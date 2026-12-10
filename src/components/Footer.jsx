import { useTranslation } from "react-i18next";
import { Link } from "../router/HashRouter.jsx";
import Logo from "./Logo.jsx";
import { SocialIcons } from "./ContactChannels.jsx";

export default function Footer() {
  const { t } = useTranslation();
  return (
    // on the veil like the page above it, so no strip of bare video shows between them
    <footer className="page-veil relative z-10 pt-24">
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label={t("brand.homeLink")} className="rounded-full">
              <Logo className="h-12 w-12" decorative />
            </Link>
            <div>
              <p className="text-sm text-text">{t("footer.rights", { year: new Date().getFullYear() })}</p>
              <p className="text-sm text-muted">{t("footer.made")}</p>
            </div>
          </div>
          <p className="max-w-sm text-sm text-muted">{t("footer.plating")}</p>
          <SocialIcons />
        </div>
      </div>
    </footer>
  );
}
