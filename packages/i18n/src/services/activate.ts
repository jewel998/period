import { i18n } from "@lingui/core";

import { DEFAULT_LOCALE } from "../constants/locales.ts";
import { localeInfo } from "../utils/locales.ts";

/**
 * Loads a catalogue and makes it the active language. Catalogues are separate chunks, so only
 * the active language is downloaded. Also keeps <html lang>, dir and data-script in sync, which
 * the font stacks and the right-to-left layout depend on.
 */
export async function activate(locale: string = DEFAULT_LOCALE): Promise<void> {
  const { messages } = await import(`../../locales/${locale}/messages.po`);
  i18n.load(locale, messages);
  i18n.activate(locale);

  const info = localeInfo(locale);
  const root = document.documentElement;
  root.lang = locale;
  root.dir = info.dir;
  root.dataset["script"] = info.script;
}
