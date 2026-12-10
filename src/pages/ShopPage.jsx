import { useState } from "react";
import { useTranslation } from "react-i18next";
import { WhatsappLogo } from "@phosphor-icons/react";
import { Link } from "../router/HashRouter.jsx";
import { categories, categoryKey, products } from "../data/Catalog.js";
import { localized } from "../utils/Format.js";
import { readStore, writeStore } from "../utils/Storage.js";
import { helloMessage, waLink } from "../utils/WhatsApp.js";
import SideChain from "../components/SideChain.jsx";
import ChainRow from "../components/ChainRow.jsx";
import Station from "../components/Station.jsx";
import ProductCard from "../components/ProductCard.jsx";

const CAT_KEY = "mirva.shop.category";
// Pieces whose info.txt has no category line still get a group, at the end
const OTHER = "__other__";
const CARD_SIZES = "(max-width: 767px) 44vw, (max-width: 1279px) 30vw, 250px";

// One group per category, in the order the categories first appear (products are static, built at deploy time)
const GROUPS = (() => {
  const list = categories.map((c, i) => ({ key: c.key, id: `shop-cat-${i}`, name: c.name, items: products.filter((p) => categoryKey(p) === c.key) }));
  const loose = products.filter((p) => !categoryKey(p));
  if (loose.length) list.push({ key: OTHER, id: "shop-cat-other", name: null, items: loose });
  return list;
})();

export default function ShopPage() {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  const [active, setActive] = useState(() => {
    const saved = readStore(CAT_KEY, "all");
    return saved === "all" || GROUPS.some((g) => g.key === saved) ? saved : "all";
  });
  // the grid only fades in after a filter change, not on page load
  const [changed, setChanged] = useState(false);

  const choose = (key) => {
    if (key === active) return;
    setActive(key);
    setChanged(true);
    writeStore(CAT_KEY, key);
  };

  const label = (g) => (g.key === OTHER ? t("shop.other") : localized(g.name, lng));
  const shown = active === "all" ? GROUPS : GROUPS.filter((g) => g.key === active);
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  const eagerCodes = new Set(
    shown
      .flatMap((g) => g.items)
      .slice(0, 4)
      .map((p) => p.code),
  );
  const chips = [{ key: "all", label: t("shop.all") }, ...GROUPS.map((g) => ({ key: g.key, label: label(g) }))];
  const wa = waLink(helloMessage());

  return (
    <div className="chain-scope">
      <SideChain watch={active} />
      <div className="chain-wrap pt-28 sm:pt-32">
        <ChainRow station={<Station kind="coin" size="lg" />}>
          <header className="max-w-2xl">
            <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] text-text">{t("shop.title")}</h1>
            <p className="mt-3 text-muted">{t("shop.lead")}</p>
          </header>
        </ChainRow>

        {/* Sticky filter, in the content column so the chain stays clear */}
        {GROUPS.length > 1 && (
          <div className="sticky top-[84px] z-20 mt-8">
            <ChainRow>
              <div role="group" aria-label={t("shop.filterLabel")} className="chip-tray">
                {chips.map((c) => (
                  <button key={c.key} type="button" className="chip" aria-pressed={c.key === active} onClick={() => choose(c.key)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </ChainRow>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {t("shop.count", { count: total })}
        </p>

        {total ? (
          <div key={active} className={changed ? "swap-in" : undefined}>
            {shown.map((g) => (
              <section key={g.key} aria-labelledby={g.id} className="pt-10 first:pt-8 lg:pt-16">
                {/* each category is a stone set on the chain */}
                <ChainRow station={<Station kind="bezel" />}>
                  <div className="reveal flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1 sm:pt-2">
                    <h2 id={g.id} className="font-display text-[clamp(1.6rem,3.8vw,2.4rem)] text-text">
                      {label(g)}
                    </h2>
                    <p className="text-sm text-muted">{t("shop.count", { count: g.items.length })}</p>
                  </div>
                  <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {g.items.map((p) => (
                      <li key={p.code} className="flex">
                        <ProductCard product={p} eager={eagerCodes.has(p.code)} sizes={CARD_SIZES} />
                      </li>
                    ))}
                  </ul>
                </ChainRow>
              </section>
            ))}
          </div>
        ) : (
          <ChainRow>
            <p className="mt-10 text-muted">{t("shop.empty")}</p>
          </ChainRow>
        )}

        {/* The clasp closes the chain: one way to ask before ordering */}
        <section aria-labelledby="shop-end-title" className="pb-6 pt-16 lg:pt-24">
          <ChainRow station={<Station kind="clasp" size="lg" />}>
            <div className="reveal max-w-2xl rounded-card border border-line bg-surface-2 p-6 sm:p-8">
              <h2 id="shop-end-title" className="font-display text-[clamp(1.4rem,3.2vw,1.95rem)] text-text">
                {t("contact.lead")}
              </h2>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-6">
                  <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
                  {t("contact.whatsappCta")}
                  <span className="sr-only">{t("contact.opens")}</span>
                </a>
              ) : (
                <Link to="/contact" className="btn btn-bezel mt-6">
                  {t("nav.contact")}
                </Link>
              )}
              <p className="mt-6 text-sm text-muted">{t("contact.delivery")}</p>
              <p className="mt-1 text-sm text-muted">{t("contact.payment")}</p>
            </div>
          </ChainRow>
        </section>
      </div>
    </div>
  );
}
