/// <reference types="vite/client" />

declare module "*.po" {
  export const messages: import("@lingui/core").Messages;
}

declare module "virtual:period-themes.css";

declare module "virtual:period-themes" {
  export const themes: { id: string; name: string; swatch: string }[];
}
