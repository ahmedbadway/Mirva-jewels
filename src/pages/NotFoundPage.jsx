import { useTranslation } from "react-i18next";
import { Link } from "../router/HashRouter.jsx";

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="relative z-10 mx-auto max-w-xl px-5 pb-10 pt-36 text-center">
      <h1 className="font-display text-3xl text-text">{t("notFound.title")}</h1>
      <p className="mt-3 text-muted">{t("notFound.text")}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn btn-bezel">
          {t("notFound.home")}
        </Link>
        <Link to="/shop" className="btn btn-gold">
          {t("nav.shop")}
        </Link>
      </div>
    </div>
  );
}
