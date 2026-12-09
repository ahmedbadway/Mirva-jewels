import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import Config from "./src/data/Config.js";

// BASE_PATH and SITE_URL come from actions/configure-pages in the deploy workflow.
const base = process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, "")}/` : "/";
const siteUrl = (process.env.SITE_URL || "").replace(/\/$/, "");

/** Absolute og:image / og:url (WhatsApp ignores relative ones) + first-visit defaults from Config.js. */
function siteUrlPlugin() {
  return {
    name: "site-url",
    transformIndexHtml(html) {
      return html
        .replaceAll("__SITE_URL__", siteUrl ? `${siteUrl}/` : base)
        .replaceAll("__DEFAULT_LANG__", Config.defaultLanguage === "en" ? "en" : "ar")
        .replaceAll("__DEFAULT_THEME__", ["dark", "light", "system"].includes(Config.defaultTheme) ? Config.defaultTheme : "dark");
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
  },
});
