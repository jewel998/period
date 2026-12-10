import "./storybook.css";
import "virtual:period-themes.css";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { activate } from "@period/i18n/services/activate";
import { withThemeByClassName, withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import { configure } from "storybook/test";
import { themes } from "virtual:period-themes";

// Testing Library waits one second for something to appear by default. Run with every story at once on a busy machine, or
// when a screen's code is fetched for the first time, that is not enough, and a story fails for being slow and not for
// being wrong. A story that is wrong still fails, a few seconds later.
configure({ asyncUtilTimeout: 5000 });

const palettes = Object.fromEntries(themes.map((t) => [t.name, t.id]));

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    // Every story is an accessibility test. Mark a known gap with test: "todo" in that story, with
    // a comment saying why, instead of turning the gate off.
    a11y: {
      test: "error",
      options: {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
        },
      },
    },
    viewport: {
      options: {
        mobile320: { name: "Small phone, 320", styles: { width: "320px", height: "640px" } },
        mobile375: { name: "Phone, 375", styles: { width: "375px", height: "812px" } },
        mobile430: { name: "Large phone, 430", styles: { width: "430px", height: "932px" } },
      },
    },
  },
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        dynamicTitle: true,
        items: [
          { value: "en", title: "English" },
          { value: "pseudo-LOCALE", title: "Pseudo (stress test)" },
        ],
      },
    },
  },
  initialGlobals: { locale: "en" },
  loaders: [
    async ({ globals }) => {
      await activate(typeof globals["locale"] === "string" ? globals["locale"] : "en");
    },
  ],
  decorators: [
    withThemeByDataAttribute({
      themes: palettes,
      defaultTheme: "Lavender",
      attributeName: "data-theme",
      parentSelector: "html",
    }),
    withThemeByClassName({
      themes: { Light: "light-mode", Dark: "dark-mode" },
      defaultTheme: "Light",
      parentSelector: "html",
    }),
    (Story) => (
      <I18nProvider i18n={i18n}>
        <Story />
      </I18nProvider>
    ),
  ],
};

export default preview;
