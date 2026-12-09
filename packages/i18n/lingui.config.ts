import { defineConfig } from "@lingui/cli";

// Launch language set. A language is listed in the picker only when its manifest status is
// "released" (see src/locales.ts); the catalogue can exist earlier as work in progress.
export default defineConfig({
  sourceLocale: "en",
  locales: ["en", "hi", "bn", "es", "pseudo-LOCALE"],
  pseudoLocale: "pseudo-LOCALE",
  fallbackLocales: { default: "en" },
  catalogs: [
    {
      path: "<rootDir>/locales/{locale}/messages",
      include: ["<rootDir>/../ui/src", "<rootDir>/../../apps/web/src"],
    },
  ],
});
