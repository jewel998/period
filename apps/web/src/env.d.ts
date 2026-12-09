/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV: "development" | "production";
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
}

// Lingui catalogues are compiled by the Vite plugin; activate() in @period/i18n imports them.
declare module "*.po" {
  export const messages: import("@lingui/core").Messages;
}

declare module "virtual:period-themes.css";

declare module "virtual:period-themes" {
  export const themes: { id: string; name: string; swatch: string }[];
}
