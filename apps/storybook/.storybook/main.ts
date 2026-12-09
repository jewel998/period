import type { StorybookConfig } from "@storybook/react-vite";

// Stories sit beside the components they cover, in every package and in the web app.
const config: StorybookConfig = {
  stories: ["../../../packages/*/src/**/*.stories.tsx", "../../../apps/web/src/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-themes",
    "@storybook/addon-vitest",
  ],
  framework: "@storybook/react-vite",
};

export default config;
