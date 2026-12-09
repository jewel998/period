import "@period/ui/styles/index.css";
import "virtual:period-themes.css";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { activate } from "@period/i18n/services/activate";
import { releasedLocaleIds } from "@period/i18n/utils/locales";
import { negotiateLocale } from "@period/i18n/utils/negotiate";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/app.tsx";
import { usePrefsStore } from "./stores/prefs-store.ts";

async function main() {
  const saved = usePrefsStore.getState().lang;
  const locale = saved ?? negotiateLocale(navigator.languages, releasedLocaleIds());
  await activate(locale);

  const root = document.getElementById("root");
  if (!root) throw new Error("Missing #root element");
  createRoot(root).render(
    <StrictMode>
      <I18nProvider i18n={i18n}>
        <App />
      </I18nProvider>
    </StrictMode>,
  );
}

void main();
