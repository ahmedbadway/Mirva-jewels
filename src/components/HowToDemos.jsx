import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Check, Checks, HandbagSimple, Plus, SealCheck, Truck, Wallet, WhatsappLogo } from "@phosphor-icons/react";
import { formatPrice, localized } from "../utils/Format.js";
import { cartMessage } from "../utils/WhatsApp.js";
import SmartImage from "./SmartImage.jsx";
import Logo from "./Logo.jsx";

/**
 * Small live demos beside the three "How to order" steps. They tell one story with real catalog
 * data: two pieces go into the bag, the same two pieces become the WhatsApp message, then the order
 * is confirmed, paid and delivered. Decorative (aria-hidden): the step text says the same thing.
 *
 * Each demo plays once when it scrolls into view (data-play: wait -> run). With reduced motion,
 * or without IntersectionObserver, it shows the final frame (data-play: done). The CSS lives in
 * styles/Index.css under "How to order: live step demos".
 */
function usePlayOnView() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      el.dataset.play = "done";
      return undefined;
    }
    el.dataset.play = "wait";
    // plays once the demo's top passes the lower quarter of the screen, whatever its height
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.play = "run";
        io.disconnect();
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Step 1: two of the pieces are added; the bag counts them. */
export function PickDemo({ pieces }) {
  const { i18n } = useTranslation();
  const ref = usePlayOnView();
  const lng = i18n.language;
  const shown = pieces.slice(0, 3);
  const picked = Math.min(2, shown.length);

  return (
    <div ref={ref} className="demo pane demo-pick" aria-hidden="true">
      <div className="demo-bag">
        <HandbagSimple size={24} weight="light" />
        <span className="demo-badge">
          <span className="demo-roll">
            <span>1</span>
            <span>{picked}</span>
          </span>
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {shown.map((p, i) => (
          <li key={p.code} className="demo-piece" style={{ "--i": i }} data-picked={i < picked ? "" : undefined}>
            <SmartImage photo={p.photos?.[0]} alt="" ratio="1 / 1" sizes="56px" className="w-14 shrink-0 rounded-[10px]" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-text">{localized(p.name, lng)}</span>
              <span className="mt-0.5 block text-sm text-muted">
                <bdi>{formatPrice(p.price, lng)}</bdi>
              </span>
            </span>
            <span className="demo-add">
              <Plus className="demo-add-plus" size={16} weight="bold" />
              <Check className="demo-add-check" size={16} weight="bold" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Step 2: the message the cart writes for those same pieces, line by line. Orders are always in Arabic. */
export function MessageDemo({ pieces }) {
  const { t } = useTranslation();
  const ref = usePlayOnView();
  const lines = cartMessage(pieces.slice(0, 2).map((product) => ({ product, qty: 1 }))).split("\n");

  return (
    <div ref={ref} className="demo pane demo-chat" aria-hidden="true">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-3">
          <Logo className="h-6 w-6" sizes="24px" decorative />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm text-text">{t("brand.name")}</span>
          <span className="block text-xs text-muted">{t("contact.whatsapp")}</span>
        </span>
        <WhatsappLogo size={22} weight="fill" className="shrink-0 text-accent" />
      </div>
      <div className="demo-chat-body">
        <p className="demo-bubble" lang="ar" dir="rtl" style={{ "--n": lines.length }}>
          {lines.map((line, i) => (
            <span key={i} className={line ? "demo-line" : "demo-line demo-gap"} style={{ "--i": i }}>
              {line}
            </span>
          ))}
          <span className="demo-ticks">
            <Checks size={16} weight="bold" />
          </span>
        </p>
      </div>
    </div>
  );
}

/** Step 3: confirmed, paid, on its way. The gold line runs from the first stop to the last. */
export function RouteDemo() {
  const { t } = useTranslation();
  const ref = usePlayOnView();
  const stops = [
    { icon: SealCheck, label: t("how.demoConfirm") },
    { icon: Wallet, label: t("how.demoPay") },
    { icon: Truck, label: t("how.demoShip") },
  ];

  return (
    <div ref={ref} className="demo pane demo-route" aria-hidden="true">
      <div className="relative">
        <span className="demo-track" />
        <span className="demo-track demo-track-gold" />
        <ol className="relative grid grid-cols-3 gap-2">
          {stops.map(({ icon: Icon, label }, i) => (
            <li key={label} className="demo-stop" style={{ "--i": i }} data-last={i === stops.length - 1 ? "" : undefined}>
              <span className="demo-node">
                <Icon size={22} weight="light" />
              </span>
              <span className="demo-stop-label">{label}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
