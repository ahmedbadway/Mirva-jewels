import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { List, X } from "@phosphor-icons/react";
import { Link, useRoute } from "../router/Router.jsx";
import Logo from "./Logo.jsx";
import LangSwitch from "./LangSwitch.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import VideoToggle from "./VideoToggle.jsx";
import CartButton from "./CartButton.jsx";
import { NAV_LOGO_SIZES } from "../utils/ImageSets.js";

const LINKS = [
  { path: "/story", key: "nav.story", match: (r) => r.name === "home" && r.section === "story" },
  { path: "/shop", key: "nav.shop", match: (r) => r.name === "shop" || r.name === "product" },
  { path: "/how-to-order", key: "nav.howTo", match: (r) => r.name === "home" && r.section === "how-to-order" },
  { path: "/reviews", key: "nav.reviews", match: (r) => r.name === "reviews" },
  { path: "/contact", key: "nav.contact", match: (r) => r.name === "home" && r.section === "contact" },
];

export default function Navbar() {
  const { t } = useTranslation();
  const route = useRoute();
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const d = menuRef.current;
    if (!d) return;
    if (menuOpen && !d.open) d.showModal();
    if (!menuOpen && d.open) d.close();
  }, [menuOpen]);

  // Close the menu when the route changes
  useEffect(() => setMenuOpen(false), [route.key]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {t("nav.skip")}
      </a>
      <div className="glass mx-auto flex h-16 max-w-6xl items-center gap-2 rounded-card ps-3 pe-2 sm:ps-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg" aria-label={t("brand.homeLink")}>
          <Logo className="h-10 w-10" sizes={NAV_LOGO_SIZES} decorative eager />
          <span className="font-display hidden text-lg leading-none tracking-wide text-text min-[420px]:inline" lang="en">
            Mirva Jewels
          </span>
        </Link>

        <nav aria-label={t("nav.label")} className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => {
              const active = l.match(route);
              return (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-[15px] transition-colors duration-200 ${active ? "text-accent" : "text-muted hover:text-text"}`}
                  >
                    {t(l.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-0.5 lg:ms-0">
          <LangSwitch />
          <ThemeToggle />
          {/* under 360px the bar is full: the pause button moves into the menu */}
          <VideoToggle className="max-[359px]:hidden" />
          <CartButton />
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-label={t("nav.openMenu")}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <List size={24} weight="light" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={menuRef}
        className="lightbox w-[min(92vw,420px)]"
        aria-label={t("nav.label")}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="glass rounded-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <Logo className="h-11 w-11" sizes="44px" decorative />
            <button type="button" className="icon-btn" aria-label={t("nav.closeMenu")} onClick={() => setMenuOpen(false)}>
              <X size={22} weight="light" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={t("nav.label")}>
            <ul className="flex flex-col">
              <li>
                <Link to="/" className="block border-b border-line py-3.5 text-lg text-text" onClick={() => setMenuOpen(false)}>
                  {t("nav.home")}
                </Link>
              </li>
              {LINKS.map((l) => (
                <li key={l.path}>
                  <Link
                    to={l.path}
                    aria-current={l.match(route) ? "page" : undefined}
                    className="block border-b border-line py-3.5 text-lg text-text aria-[current=page]:text-accent"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <VideoToggle row className="min-[360px]:hidden" />
        </div>
      </dialog>
    </header>
  );
}
