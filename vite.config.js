import { defineConfig } from "vite";

// BASE_PATH and SITE_URL come from actions/configure-pages in the deploy workflow.
const base = process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, "")}/` : "/";
const siteUrl = (process.env.SITE_URL || "").replace(/\/$/, "");

/** Absolute og:image / og:url: WhatsApp ignores relative ones. */
const siteUrlPlugin = {
  name: "site-url",
  transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", siteUrl ? `${siteUrl}/` : base),
};

export default defineConfig({
  base,
  plugins: [siteUrlPlugin],
  // three.js is the chain's own file and loads after the page: its size is expected
  build: { target: "es2022", chunkSizeWarningLimit: 700 },
});
