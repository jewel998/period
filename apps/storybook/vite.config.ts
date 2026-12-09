import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import { periodThemes } from "@period/tokens/node/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const linguiConfig = fileURLToPath(
  new URL("../../packages/i18n/lingui.config.ts", import.meta.url),
);

// Shared by Storybook (dev and build) and by the Vitest run, so both see the same app.
export default defineConfig({
  plugins: [
    tailwindcss(),
    lingui({ macroTransform: true, configPath: linguiConfig }),
    periodThemes(),
  ],
});
