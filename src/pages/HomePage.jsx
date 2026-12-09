import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, WhatsappLogo } from "@phosphor-icons/react";
import { Link, useRoute } from "../router/HashRouter.jsx";
import { media, reviews } from "../data/Catalog.js";
import { asset } from "../utils/Images.js";
import { helloMessage, waLink } from "../utils/WhatsApp.js";
import ChainSvg from "../components/ChainSvg.jsx";
import Charm from "../components/Charm.jsx";
import Logo from "../components/Logo.jsx";
import SmartImage from "../components/SmartImage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useChannels } from "../components/ContactChannels.jsx";

/*
 * Layout grid shared by every charm section:
 *  phones:  [chain column 48px | content]
 *  desktop: [content | chain column | content], sides alternate
 */
function ChainSection({ id, side = "start", charm, children, labelledBy }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-28">
      <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 lg:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)] lg:gap-x-0">
        <div className="col-start-1 row-start-1 flex justify-center pt-1 lg:col-start-2">{charm}</div>
        <div className={`reveal col-start-2 row-start-1 ${side === "start" ? "lg:col-start-1" : "lg:col-start-3"}`}>{children}</div>
      </div>
    </section>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

function Hero() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && navigator.connection?.saveData;
  const playVideo = !!media.video && !reduced && !saveData;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative z-10 flex min-h-[100dvh] flex-col overflow-hidden">
      {/* Background: looping muted video, or the monogram as poster until the video exists */}
      <div className="absolute inset-0 -z-10">
        {/* the monogram is the poster: visible until the video paints, and instead of it when there is none */}
        <div className="flex h-full w-full items-start justify-center pt-[13dvh] lg:items-center lg:justify-end lg:pe-[8vw] lg:pt-0">
          <Logo className="w-[min(44vw,240px)] opacity-90 lg:w-[min(36vw,480px)]" decorative eager />
        </div>
        {playVideo && (
          <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" aria-label={t("hero.videoLabel")}>
            <source src={asset(media.video.src)} type={media.video.type} />
          </video>
        )}
        {/* Scrim, tuned per theme through --scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-[var(--scrim)] to-transparent" />
      </div>

      <div className="mx-auto mt-auto w-full max-w-6xl px-4 pb-8 pt-[42dvh] sm:px-6 lg:pb-16 lg:pt-28">
        <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 lg:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)] lg:gap-x-0">
          <div className="glass col-start-2 row-start-1 max-w-xl rounded-2xl p-6 sm:p-8 lg:col-span-1 lg:col-start-1">
            <p className="mb-3 text-sm font-medium tracking-wide text-accent">{t("hero.kicker")}</p>
            <h1 id="hero-title" className="font-display text-[clamp(2.1rem,7vw,4.25rem)] leading-[1.12] text-text">
              {t("hero.title")}
            </h1>
            <p className="mt-4 max-w-[48ch] text-base text-muted sm:text-lg">{t("hero.lead")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop" className="btn btn-gold">
                {t("hero.shop")}
                <ArrowUpRight size={18} weight="bold" className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
              <Link to="/how-to-order" className="btn btn-ghost">
                {t("hero.how")}
              </Link>
            </div>
          </div>
          {/* the pendant: where the chain begins */}
          <div className="col-start-1 row-start-2 flex justify-center pt-8 lg:col-start-2 lg:row-start-2">
            <Charm kind="pendant" size={52} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Story() {
  const { t } = useTranslation();
  const points = [1, 2, 3];
  return (
    <ChainSection id="story" side="end" labelledBy="story-title" charm={<Charm kind="stone" />}>
      <div className="glass rounded-2xl p-6 sm:p-9">
        <h2 id="story-title" className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] leading-tight text-text">
          {t("story.title")}
        </h2>
        <p className="mt-5 max-w-[62ch] text-muted">{t("story.p1")}</p>
        <p className="mt-3 max-w-[62ch] text-muted">{t("story.p2")}</p>
        <figure className="mt-8 border-s-2 border-accent ps-5">
          <blockquote className="font-display text-xl leading-relaxed text-text sm:text-2xl">{t("story.quote")}</blockquote>
          <figcaption className="mt-2 text-sm text-accent">{t("story.quoteBy")}</figcaption>
        </figure>
      </div>
      <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-[auto_1fr] lg:mt-10">
        {points.map((n) => (
          <div key={n} className="contents">
            <dt className="font-medium text-text sm:border-t sm:border-line sm:pt-4">{t(`story.point${n}Title`)}</dt>
            <dd className="-mt-4 border-b border-line pb-4 text-muted sm:mt-0 sm:border-b-0 sm:border-t sm:pb-0 sm:pt-4">{t(`story.point${n}Text`)}</dd>
          </div>
        ))}
      </dl>
    </ChainSection>
  );
}

function HowTo() {
  const { t } = useTranslation();
  const steps = [1, 2, 3];
  return (
    <section id="how-to-order" aria-labelledby="how-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-28">
      <div className="reveal grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 lg:block">
        <div className="col-start-2 max-w-2xl lg:mx-auto lg:text-center">
          <h2 id="how-title" className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] leading-tight text-text">
            {t("how.title")}
          </h2>
          <p className="mt-3 text-muted">{t("how.lead")}</p>
        </div>
      </div>

      <ol className="mt-10 grid gap-8 lg:mt-16 lg:grid-cols-3 lg:gap-6">
        {steps.map((n) => (
          <li key={n} className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 lg:flex lg:flex-col lg:items-center">
            <div className="flex justify-center pt-1">
              <Charm kind="step" n={n} size={48} />
            </div>
            <div className="reveal glass rounded-2xl p-5 lg:mt-4 lg:w-full lg:p-7 lg:text-center">
              <p className="text-sm text-accent">{t("how.stepLabel", { n })}</p>
              <h3 className="mt-1 text-xl font-semibold text-text">{t(`how.step${n}Title`)}</h3>
              <p className="mt-2 text-muted">{t(`how.step${n}Text`)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="reveal mt-10 grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 lg:flex lg:justify-center">
        <Link to="/shop" className="btn btn-gold col-start-2 justify-self-start">
          {t("how.cta")}
        </Link>
      </div>
    </section>
  );
}

function ReviewsPreview() {
  const { t } = useTranslation();
  const shots = reviews.slice(0, 3);
  return (
    <ChainSection id="reviews-preview" side="start" labelledBy="reviews-preview-title" charm={<Charm kind="stone" />}>
      <h2 id="reviews-preview-title" className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] leading-tight text-text">
        {t("reviewsTeaser.title")}
      </h2>
      <p className="mt-3 max-w-[52ch] text-muted">{t("reviewsTeaser.lead")}</p>
      {shots.length ? (
        <>
          <ul className="mt-7 grid grid-cols-3 gap-2.5">
            {shots.map((r, i) => (
              <li key={r.id} className="overflow-hidden rounded-xl border border-line">
                <Link to="/reviews" aria-label={t("reviews.open", { n: i + 1 })}>
                  <SmartImage photo={r} alt={t("reviews.shotAlt", { n: i + 1 })} ratio="9 / 16" sizes="(max-width: 1023px) 30vw, 160px" />
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/reviews" className="btn btn-ghost mt-6">
            {t("reviewsTeaser.all")}
          </Link>
        </>
      ) : (
        <div className="mt-7">
          <EmptyState compact />
        </div>
      )}
    </ChainSection>
  );
}

function Contact() {
  const { t } = useTranslation();
  const channels = useChannels();
  const wa = waLink(helloMessage());
  return (
    <ChainSection id="contact" side="end" labelledBy="contact-title" charm={<Charm kind="clasp" size={60} />}>
      <div className="glass rounded-2xl p-6 sm:p-9">
        <h2 id="contact-title" className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] leading-tight text-text">
          {t("contact.title")}
        </h2>
        <p className="mt-3 text-muted">{t("contact.lead")}</p>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-6">
            <WhatsappLogo size={22} weight="fill" aria-hidden="true" />
            {t("contact.whatsappCta")}
            <span className="sr-only">{t("contact.opens")}</span>
          </a>
        )}
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {channels.map(({ id, icon: Icon, label, value, href, external }) => (
            <li key={id}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex min-h-14 items-center gap-4 py-3 transition-colors duration-200"
              >
                <Icon size={22} weight="light" className="shrink-0 text-accent" aria-hidden="true" />
                <span className="text-text">{label}</span>
                <bdi dir="ltr" className="ms-auto truncate text-sm text-muted group-hover:text-text">
                  {value}
                </bdi>
                {external && <span className="sr-only">{t("contact.opens")}</span>}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">{t("contact.delivery")}</p>
        <p className="mt-1 text-sm text-muted">{t("contact.payment")}</p>
      </div>
    </ChainSection>
  );
}

export default function HomePage() {
  const route = useRoute();
  // state, not a ref: the chain must measure after this element exists
  const [container, setContainer] = useState(null);

  // Scroll to the charm the link asked for (#/story, #/how-to-order, #/contact ...)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (route.section === "top") {
      window.scrollTo({ top: 0, behavior: route.key === 0 || reduce ? "auto" : "smooth" });
      return;
    }
    const el = document.getElementById(route.section);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduce || route.key === 0 ? "auto" : "smooth", block: "start" }));
  }, [route.section, route.key]);

  return (
    <div ref={setContainer} className="relative">
      <ChainSvg container={container} />
      <Hero />
      <Story />
      <HowTo />
      <ReviewsPreview />
      <Contact />
    </div>
  );
}
