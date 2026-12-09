import { useTranslation } from "react-i18next";
import { EnvelopeSimple, FacebookLogo, InstagramLogo, Phone, TiktokLogo, WhatsappLogo } from "@phosphor-icons/react";
import Config from "../data/Config.js";
import { helloMessage, waLink } from "../utils/WhatsApp.js";

const clean = (v) => String(v || "").trim();

/** Every contact channel from Config.js. An empty value hides its row. */
export function useChannels() {
  const { t } = useTranslation();
  const list = [
    { id: "whatsapp", icon: WhatsappLogo, label: t("contact.whatsapp"), value: clean(Config.whatsapp) ? `+${clean(Config.whatsapp)}` : "", href: waLink(helloMessage()), external: true },
    { id: "phone", icon: Phone, label: t("contact.call"), value: clean(Config.phone), href: clean(Config.phone) ? `tel:${clean(Config.phone).replace(/[^\d+]/g, "")}` : "" },
    { id: "email", icon: EnvelopeSimple, label: t("contact.email"), value: clean(Config.email), href: clean(Config.email) ? `mailto:${clean(Config.email)}` : "" },
    { id: "instagram", icon: InstagramLogo, label: t("contact.instagram"), value: handle(Config.social?.instagram), href: clean(Config.social?.instagram), external: true },
    { id: "tiktok", icon: TiktokLogo, label: t("contact.tiktok"), value: handle(Config.social?.tiktok), href: clean(Config.social?.tiktok), external: true },
    { id: "facebook", icon: FacebookLogo, label: t("contact.facebook"), value: "Mirva Jewels", href: clean(Config.social?.facebook), external: true },
  ];
  return list.filter((c) => c.href);
}

function handle(url) {
  const u = clean(url);
  if (!u) return "";
  const m = u.match(/(?:instagram\.com|tiktok\.com)\/(@?[\w.]+)/i);
  if (!m) return u;
  return m[1].startsWith("@") ? m[1] : `@${m[1]}`;
}

export function SocialIcons({ className = "" }) {
  const { t } = useTranslation();
  const channels = useChannels().filter((c) => ["instagram", "tiktok", "facebook", "whatsapp"].includes(c.id));
  return (
    <ul className={`flex items-center gap-1 ${className}`} aria-label={t("contact.follow")}>
      {channels.map(({ id, icon: Icon, label, href }) => (
        <li key={id}>
          <a className="icon-btn text-muted hover:text-accent" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} ${t("contact.opens")}`}>
            <Icon size={22} weight="light" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
