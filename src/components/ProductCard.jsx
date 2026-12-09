import { useTranslation } from "react-i18next";
import { Link } from "../router/HashRouter.jsx";
import { formatPrice, localized } from "../utils/Format.js";
import SmartImage from "./SmartImage.jsx";
import AddToCart from "./AddToCart.jsx";

/** Shop card. Faux glass (no backdrop blur) so a full grid stays smooth on mid-range phones. */
export default function ProductCard({ product, eager = false }) {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  const name = localized(product.name, lng);
  const soldOut = !product.available || typeof product.price !== "number";

  return (
    <article className="glass-faux group relative flex w-full flex-col overflow-hidden rounded-2xl">
      <Link to={`/product/${product.code}`} className="block rounded-t-2xl" aria-label={t("product.view", { name })}>
        <div className="relative overflow-hidden">
          <SmartImage
            photo={product.photos[0]}
            alt={name}
            eager={eager}
            sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 300px"
            imgClassName="transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
          />
          {soldOut && (
            <span className="absolute start-2 top-2 rounded-full bg-surface/85 px-2.5 py-1 text-xs font-semibold text-text">{t("product.soldOut")}</span>
          )}
          {product.spin && <span className="absolute end-2 top-2 rounded-full bg-surface/85 px-2.5 py-1 text-xs font-semibold text-accent">{t("product.spinTab")}</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="text-xs text-muted">{t("shop.code", { code: product.code })}</p>
        <h3 className="text-[15px] font-medium leading-snug text-text sm:text-base">
          <Link to={`/product/${product.code}`} className="hover:text-accent">
            {name}
          </Link>
        </h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="font-display text-lg text-accent">
            <bdi>{formatPrice(product.price, lng)}</bdi>
          </p>
          <AddToCart product={product} compact />
        </div>
      </div>
    </article>
  );
}
