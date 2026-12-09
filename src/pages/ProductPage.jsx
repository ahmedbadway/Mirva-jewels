import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLeft, WhatsappLogo } from "@phosphor-icons/react";
import { Link } from "../router/HashRouter.jsx";
import { categoryKey, products, productsByCode } from "../data/Catalog.js";
import { formatPrice, localized } from "../utils/Format.js";
import { singleProductMessage, waLink } from "../utils/WhatsApp.js";
import AddToCart from "../components/AddToCart.jsx";
import { QtyStepper } from "../components/CartDrawer.jsx";
import Gallery from "../components/Gallery.jsx";
import SpinViewer from "../components/SpinViewer.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Config from "../data/Config.js";

export default function ProductPage({ code }) {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  const product = productsByCode.get(code);
  const [qty, setQty] = useState(1);
  const [spinFailed, setSpinFailed] = useState(false);
  const [view, setView] = useState("spin");
  const onSpinFail = useCallback(() => setSpinFailed(true), []);

  if (!product) {
    return (
      <div className="relative z-10 mx-auto max-w-xl px-5 pb-10 pt-36 text-center">
        <h1 className="font-display text-3xl text-text">{t("product.notFoundTitle")}</h1>
        <p className="mt-3 text-muted">{t("product.notFoundText")}</p>
        <Link to="/shop" className="btn btn-gold mt-8">
          {t("product.back")}
        </Link>
      </div>
    );
  }

  const name = localized(product.name, lng);
  const hasSpin = !!product.spin && !spinFailed;
  const showSpin = hasSpin && (view === "spin" || !product.photos.length);
  const available = product.available && typeof product.price === "number";
  const wa = waLink(singleProductMessage(product));
  const related = products.filter((p) => p.code !== product.code && categoryKey(p) === categoryKey(product)).slice(0, 4);

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-32">
      <Link to="/shop" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-text">
        <ArrowLeft size={18} className="rtl:-scale-x-100" aria-hidden="true" />
        {t("product.back")}
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          {hasSpin && product.photos.length > 0 && (
            <div className="mb-3 inline-flex rounded-full border border-line p-1" role="group" aria-label={name}>
              {[
                ["spin", t("product.spinTab")],
                ["photos", t("product.photosTab")],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={view === k}
                  onClick={() => setView(k)}
                  className={`min-h-10 rounded-full px-4 text-sm transition-colors duration-200 ${view === k ? "bg-accent text-on-accent" : "text-text"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {showSpin ? <SpinViewer spin={product.spin} name={name} onFail={onSpinFail} /> : <Gallery photos={product.photos} name={name} />}
        </div>

        <div className="lg:pt-10">
          <p className="text-sm text-accent">
            {localized(product.category, lng) && (
              <>
                {localized(product.category, lng)} <span className="text-muted">·</span>{" "}
              </>
            )}
            <span className="text-muted">{t("shop.code", { code: product.code })}</span>
          </p>
          <h1 className="font-display mt-2 text-[clamp(1.9rem,5vw,3rem)] leading-tight text-text">{name}</h1>
          <p className="font-display mt-4 text-3xl text-accent">
            <bdi>{formatPrice(product.price, lng)}</bdi>
          </p>
          {localized(product.description, lng) && <p className="mt-5 max-w-[60ch] text-muted">{localized(product.description, lng)}</p>}
          <p className="mt-4 text-sm text-muted">{t("product.plating")}</p>

          {available ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="sr-only">{t("product.quantity")}</span>
              <QtyStepper qty={qty} name={name} size="lg" onChange={(q) => setQty(Math.max(1, Math.min(Config.maxQuantity || 20, q)))} />
              <AddToCart product={product} qty={qty} className="flex-1 sm:flex-none" />
            </div>
          ) : (
            <p className="mt-8 rounded-xl border border-line p-4 text-text">{t("product.soldOutNote")}</p>
          )}

          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-3 w-full sm:w-auto">
              <WhatsappLogo size={20} weight="fill" className="text-accent" aria-hidden="true" />
              {available ? t("product.orderNow") : t("product.askSoldOut")}
              <span className="sr-only">{t("contact.opens")}</span>
            </a>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-20">
          <h2 id="related-title" className="font-display text-2xl text-text">
            {t("product.related")}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => (
              <li key={p.code} className="flex">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
