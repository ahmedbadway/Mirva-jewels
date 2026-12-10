import { useTranslation } from "react-i18next";
import { Link } from "../router/HashRouter.jsx";
import { localized, priceParts } from "../utils/Format.js";
import SmartImage from "./SmartImage.jsx";
import AddToCart from "./AddToCart.jsx";

/**
 * Product card: a glass pane under the photo, hairline that turns gold on hover, price in the display face.
 * The whole card opens the product (one link, stretched over the card); the round gold
 * button above it adds to the cart and flies the photo into the bag.
 */
export default function ProductCard({ product, eager = false, sizes = "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 300px" }) {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  const name = localized(product.name, lng);
  const price = priceParts(product.price, lng);

  return (
    <article className="card group" data-fly-scope="">
      <div data-fly-source="">
        <SmartImage photo={product.photos[0]} alt={name} eager={eager} sizes={sizes} imgClassName="group-hover:scale-[1.04]" />
      </div>
      <div className="card-body flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="flex items-center gap-2 text-xs text-muted">
          <span>{t("shop.code", { code: product.code })}</span>
          {product.spin && <span className="text-accent">{t("product.spinTab")}</span>}
        </p>
        <h3 className="text-[15px] leading-snug text-text sm:text-base">
          <Link to={`/product/${product.code}`} className="card-link">
            {name}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          {/* the currency is set smaller so the price stays on one line next to the button on narrow phones */}
          <p className="font-display min-w-0 text-lg leading-tight text-accent sm:text-xl">
            {price && (
              <bdi>
                {price.amount} <span className="text-[0.7em]">{price.currency}</span>
              </bdi>
            )}
          </p>
          <AddToCart product={product} compact className="z-[2]" />
        </div>
      </div>
    </article>
  );
}
