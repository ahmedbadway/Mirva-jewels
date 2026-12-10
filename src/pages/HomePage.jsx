import { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, WhatsappLogo } from "@phosphor-icons/react";
import { Link, useRoute } from "../router/HashRouter.jsx";
import { media, products, productsByCode, reviews } from "../data/Catalog.js";
import Config from "../data/Config.js";
import { asset } from "../utils/Images.js";
import { helloMessage, waLink } from "../utils/WhatsApp.js";
import SideChain from "../components/SideChain.jsx";
import ChainRow from "../components/ChainRow.jsx";
import Station from "../components/Station.jsx";
import FeaturedShelf from "../components/FeaturedShelf.jsx";
import Logo from "../components/Logo.jsx";
import SmartImage from "../components/SmartImage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { MessageDemo, PickDemo, RouteDemo } from "../components/HowToDemos.jsx";
import { useChannels } from "../components/ContactChannels.jsx";

const H2 = "font-display text-[clamp(1.9rem,4.6vw,3rem)] text-text";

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

/** Config.featured codes that exist and are in stock; the first pieces of the shop if none are set. */
function featuredPieces() {
  const chosen = (Config.featured || []).map((c) => productsByCode.get(String(c).trim())).filter((p) => p && p.available);
  return (chosen.length ? chosen : products.filter((p) => p.available)).slice(0, 4);
}

function Hero() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && navigator.connection?.saveData;
  const playVideo = !!media.video && !reduced && !saveData;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100dvh] flex-col overflow-hidden">
      {/* Background: looping muted video, or the monogram as its poster until a video exists */}
      <div className="absolute inset-0">
        <div className="flex h-full w-full items-start justify-center pt-[14dvh] lg:items-center lg:justify-end lg:pe-[8vw] lg:pt-0">
          <Logo className="w-[min(42vw,230px)] opacity-90 lg:w-[min(32vw,430px)]" decorative eager />
        </div>
        {playVideo && (
          <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" aria-label={t("hero.videoLabel")}>
            <source src={asset(media.video.src)} type={media.video.type} />
          </video>
        )}
        {/* scrim, tuned per theme through --scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-[var(--scrim)] to-transparent" />
      </div>

      <div className="chain-wrap relative mt-auto w-full pb-10 pt-[40dvh] lg:pb-20 lg:pt-28">
        <ChainRow station={<Station kind="drop" size="lg" />}>
          <div className="hero-panel glass max-w-xl rounded-card p-6 sm:p-8">
            <p className="text-sm text-accent">{t("hero.kicker")}</p>
            <h1 id="hero-title" className="font-display mt-2 text-[clamp(2.2rem,7vw,4.25rem)] text-text">
              {t("hero.title")}
            </h1>
            <p className="mt-4 max-w-[46ch] text-base text-muted sm:text-lg">{t("hero.lead")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop" className="btn btn-gold">
                {t("hero.shop")}
                <ArrowUpRight size={18} weight="bold" className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
              <Link to="/how-to-order" className="btn btn-bezel">
                {t("hero.how")}
              </Link>
            </div>
          </div>
        </ChainRow>
      </div>
    </section>
  );
}

function Featured() {
  const { t } = useTranslation();
  const pieces = featuredPieces();
  if (!pieces.length) return null;
  return (
    <section id="featured" aria-labelledby="featured-title" className="chain-wrap scroll-mt-24 py-16 lg:py-24">
      <ChainRow station={<Station kind="coin" />}>
        <div className="reveal">
          <h2 id="featured-title" className={H2}>
            {t("featured.title")}
          </h2>
          <p className="mt-3 max-w-[52ch] text-muted">{t("featured.lead")}</p>
        </div>
        <div className="mt-6 sm:mt-8">
          <FeaturedShelf items={pieces} />
        </div>
        <Link to="/shop" className="btn btn-gold mt-8">
          {t("hero.shop")}
          <ArrowUpRight size={18} weight="bold" className="rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </ChainRow>
    </section>
  );
}

function Story() {
  const { t } = useTranslation();
  const points = [1, 2, 3];
  return (
    <section id="story" aria-labelledby="story-title" className="chain-wrap scroll-mt-24 py-16 lg:py-28">
      <ChainRow station={<Station kind="locket" />}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div className="reveal">
            <h2 id="story-title" className={H2}>
              {t("story.title")}
            </h2>
            <p className="mt-5 max-w-[62ch] text-muted">{t("story.p1")}</p>
            <p className="mt-3 max-w-[62ch] text-muted">{t("story.p2")}</p>
          </div>
          <figure className="reveal lg:self-end">
            <blockquote className="font-display text-[clamp(1.45rem,3vw,2.05rem)] text-text">{t("story.quote")}</blockquote>
            <figcaption className="mt-3 text-sm text-accent">{t("story.quoteBy")}</figcaption>
          </figure>
        </div>
        <dl className="reveal mt-12 grid gap-x-10 gap-y-1 border-t border-line pt-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-y-6">
          {points.map((n) => (
            <Fragment key={n}>
              <dt className="font-display text-lg text-accent">{t(`story.point${n}Title`)}</dt>
              <dd className="mb-5 text-muted last:mb-0 sm:mb-0">{t(`story.point${n}Text`)}</dd>
            </Fragment>
          ))}
        </dl>
      </ChainRow>
    </section>
  );
}

function HowTo() {
  const { t } = useTranslation();
  const pieces = featuredPieces();
  // one story across the steps: the pieces picked in step 1 are the ones in the step 2 message
  const demos = [pieces.length ? <PickDemo pieces={pieces} /> : null, pieces.length ? <MessageDemo pieces={pieces} /> : null, <RouteDemo />];
  const steps = [1, 2, 3];
  return (
    <section id="how-to-order" aria-labelledby="how-title" className="chain-wrap scroll-mt-24 py-16 lg:py-28">
      <ChainRow>
        <div className="reveal max-w-2xl">
          <h2 id="how-title" className={H2}>
            {t("how.title")}
          </h2>
          <p className="mt-3 text-muted">{t("how.lead")}</p>
        </div>
      </ChainRow>
      {/* each step is a numbered medallion on the chain, with a small live demo of what happens */}
      <ol className="mt-10 flex flex-col gap-12 lg:mt-14 lg:gap-16">
        {steps.map((n, i) => (
          <li key={n}>
            <ChainRow station={<Station kind="step" n={n} />}>
              {/* desktop: text | demo; phones: the demo under the text */}
              <div className="lg:grid lg:grid-cols-[minmax(0,19rem)_minmax(0,27rem)] lg:items-start lg:gap-x-14">
                <div className="reveal max-w-xl pt-1 sm:pt-2">
                  <h3 className="font-display text-[clamp(1.35rem,3vw,1.8rem)] text-text">{t(`how.step${n}Title`)}</h3>
                  <p className="mt-2 text-muted">{t(`how.step${n}Text`)}</p>
                </div>
                {demos[i] && <div className="mt-5 max-w-md lg:mt-0 lg:max-w-none">{demos[i]}</div>}
              </div>
            </ChainRow>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ReviewsPreview() {
  const { t } = useTranslation();
  const shots = reviews.slice(0, 3);
  const samples = shots.some((r) => r.sample);
  return (
    <section id="reviews-preview" aria-labelledby="reviews-preview-title" className="chain-wrap scroll-mt-24 py-16 lg:py-28">
      <ChainRow station={<Station kind="bezel" />}>
        <div className="reveal">
          <h2 id="reviews-preview-title" className={H2}>
            {t("reviewsTeaser.title")}
          </h2>
          <p className="mt-3 max-w-[52ch] text-muted">{t(samples ? "reviewsTeaser.sampleLead" : "reviewsTeaser.lead")}</p>
        </div>
        {shots.length ? (
          <div className="reveal">
            <ul className="mt-7 grid max-w-xl grid-cols-3 gap-2.5">
              {shots.map((r, i) => (
                <li key={r.id} className="overflow-hidden rounded-card border border-line">
                  <Link to="/reviews" aria-label={t(samples ? "reviews.sampleOpen" : "reviews.open", { n: i + 1 })}>
                    <SmartImage photo={r} alt={t(samples ? "reviews.sampleAlt" : "reviews.shotAlt", { n: i + 1 })} ratio="9 / 16" sizes="(max-width: 1023px) 30vw, 180px" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/reviews" className="btn btn-bezel mt-6">
              {t("reviewsTeaser.all")}
            </Link>
          </div>
        ) : (
          <div className="reveal mt-7 max-w-xl">
            <EmptyState compact />
          </div>
        )}
      </ChainRow>
    </section>
  );
}

function Contact() {
  const { t } = useTranslation();
  const channels = useChannels();
  const wa = waLink(helloMessage());
  return (
    <section id="contact" aria-labelledby="contact-title" className="chain-wrap scroll-mt-24 pb-6 pt-16 lg:pt-28">
      {/* the clasp: where the chain ends */}
      <ChainRow station={<Station kind="clasp" size="lg" />}>
        <div className="reveal max-w-2xl rounded-card border border-line bg-surface-2 p-6 sm:p-9">
          <h2 id="contact-title" className={H2}>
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
          <ul className="mt-8 divide-y divide-line">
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
      </ChainRow>
    </section>
  );
}

export default function HomePage() {
  const route = useRoute();

  // Scroll to the section the link asked for (#/story, #/how-to-order, #/contact ...)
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
    <div className="chain-scope">
      <SideChain />
      <Hero />
      <Featured />
      <Story />
      <HowTo />
      <ReviewsPreview />
      <Contact />
    </div>
  );
}
