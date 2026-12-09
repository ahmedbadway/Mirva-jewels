import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { categories, categoryKey, products } from "../data/Catalog.js";
import { readStore, writeStore } from "../utils/Storage.js";
import ProductCard from "../components/ProductCard.jsx";

const CAT_KEY = "mirva.shop.category";

export default function ShopPage() {
  const { t, i18n } = useTranslation();
  const lng = i18n.language;
  const [active, setActive] = useState(() => {
    const saved = readStore(CAT_KEY, "all");
    return saved === "all" || categories.some((c) => c.key === saved) ? saved : "all";
  });

  const list = useMemo(() => (active === "all" ? products : products.filter((p) => categoryKey(p) === active)), [active]);

  const choose = (key) => {
    setActive(key);
    writeStore(CAT_KEY, key);
  };

  const chips = [{ key: "all", label: t("shop.all") }, ...categories.map((c) => ({ key: c.key, label: c.name[lng] || c.name.ar }))];

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-32">
      <header className="max-w-2xl">
        <h1 className="font-display text-[clamp(2.1rem,6vw,3.5rem)] leading-tight text-text">{t("shop.title")}</h1>
        <p className="mt-3 text-muted">{t("shop.lead")}</p>
      </header>

      <div className="sticky top-[84px] z-20 -mx-4 mt-8 px-4 sm:mx-0 sm:px-0">
        <div role="group" aria-label={t("shop.filterLabel")} className="rail flex gap-2 overflow-x-auto py-1">
          {chips.map((c) => {
            const on = c.key === active;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={on}
                onClick={() => choose(c.key)}
                className={`min-h-11 shrink-0 rounded-full border px-4 text-sm transition-colors duration-200 ${
                  on ? "border-accent bg-accent text-on-accent" : "border-line bg-[var(--glass-strong)] text-text hover:border-accent"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {t("shop.count", { count: list.length })}
      </p>

      {list.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <li key={p.code} className="flex">
              <div className="w-full">
                <ProductCard product={p} eager={i < 4} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-muted">{t("shop.empty")}</p>
      )}
    </div>
  );
}
