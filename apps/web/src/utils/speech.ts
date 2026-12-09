/** The part of a speech voice that the app reads. The browser's own voice objects have it. */
export interface VoiceInfo {
  lang: string;
  localService: boolean;
  default?: boolean;
}

/**
 * A voice to read with, or `null` when there is none. Only voices that run on the device are used, so what she hears
 * read aloud (her cycle, her forecast) is never sent to a network voice. A voice must speak the language, and one that
 * speaks it with the region she uses is preferred, then the device's default voice.
 */
export function pickVoice<T extends VoiceInfo>(voices: readonly T[], language: string): T | null {
  const wanted = language.toLowerCase();
  const base = wanted.split("-")[0] ?? wanted;
  const local = voices.filter(
    (v) => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === base,
  );
  return (
    local.find((v) => v.lang.toLowerCase().replace("_", "-") === wanted) ??
    local.find((v) => v.default) ??
    local[0] ??
    null
  );
}

/**
 * The text in sentences, so each is spoken on its own and a long one is never cut off partway. A full stop, a question
 * mark, an exclamation mark or the danda (the full stop of Hindi and Bengali) ends one.
 */
export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?।]+[.!?।]*/g) ?? []).map((part) => part.trim()).filter(Boolean);
}
