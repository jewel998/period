import { fileURLToPath } from "node:url";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.ts";

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url));

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      name: "storybook",
      browser: {
        enabled: true,
        headless: true,
        // Locally this uses the Chrome that is already installed. CI installs Playwright's Chromium.
        provider: playwright(process.env["CI"] ? {} : { launchOptions: { channel: "chrome" } }),
        instances: [{ browser: "chromium" }],
      },
    },
    plugins: [storybookTest({ configDir })],
  }),
);
