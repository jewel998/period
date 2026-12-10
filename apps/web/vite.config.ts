import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import { periodThemes } from "@period/tokens/node/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { type Plugin, defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const linguiConfig = fileURLToPath(
  new URL("../../packages/i18n/lingui.config.ts", import.meta.url),
);

const brand = JSON.parse(readFileSync(new URL("./brand.json", import.meta.url), "utf8")) as {
  name: string;
  description: string;
};

/** Fills %APP_NAME% and %APP_DESCRIPTION% in index.html from brand.json. */
function brandInHtml() {
  return {
    name: "brand-in-html",
    transformIndexHtml: (html: string) =>
      html.replaceAll("%APP_NAME%", brand.name).replaceAll("%APP_DESCRIPTION%", brand.description),
  };
}

/**
 * Adds Chrome's WebMCP origin trial key to the page when `VITE_WEBMCP_ORIGIN_TRIAL` is set, so an AI assistant in the
 * browser can use the app's tools without the visitor turning on a flag. The key is public and tied to one origin. With
 * none set, nothing is added and the tools still work in a browser where WebMCP is switched on.
 */
function webMcpTrial(): Plugin {
  let key = "";
  return {
    name: "webmcp-origin-trial",
    configResolved: (config) => {
      const value: unknown = config.env.VITE_WEBMCP_ORIGIN_TRIAL;
      key = typeof value === "string" ? value : "";
    },
    transformIndexHtml: () =>
      key
        ? [
            {
              tag: "meta",
              attrs: { "http-equiv": "origin-trial", content: key },
              injectTo: "head-prepend",
            },
          ]
        : [],
  };
}

/**
 * The app works offline. Everything the app is made of is cached when it is first loaded, and a new version
 * waits until she accepts it (`registerType: "prompt"`), so the page never changes under her. The worker
 * only answers for the app, not for the Storybook that is served beside it, and it keeps no data: her logs
 * live in the page's own storage.
 */
const pwa = VitePWA({
  registerType: "prompt",
  injectRegister: false,
  includeAssets: ["icons/apple-touch-icon.png", "icons/mark.svg"],
  manifest: {
    name: brand.name,
    short_name: brand.name,
    description: brand.description,
    start_url: "/period/",
    scope: "/period/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf8f5",
    theme_color: "#7f56d9",
    // Long-press the installed app for a way straight in. Android and desktop browsers show these. Safari on an iPhone
    // does not, so there the same addresses work from the Shortcuts app or a bookmark.
    shortcuts: [
      {
        name: "How do I feel today",
        short_name: "Mood",
        url: "/period/?sheet=mood",
        icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Log a day",
        short_name: "Log",
        url: "/period/?sheet=log",
        icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
    icons: [
      { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,png,woff2,webmanifest}"],
    navigateFallback: "/period/index.html",
    navigateFallbackDenylist: [/^\/period\/storybook\//],
    cleanupOutdatedCaches: true,
  },
});

// The site is served from https://jewel998.github.io/period/, so everything lives under /period/.
export default defineConfig({
  base: "/period/",
  plugins: [
    react(),
    tailwindcss(),
    lingui({ macroTransform: true, configPath: linguiConfig }),
    periodThemes(),
    brandInHtml(),
    webMcpTrial(),
    pwa,
  ],
});
