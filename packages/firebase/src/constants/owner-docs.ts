/** The settings documents, one for each concern, so a change in one cannot clash with another. */
export const SETTINGS_DOCS = [
  "appearance",
  "regional",
  "cycle",
  "privacy",
  "accessibility",
] as const;

/** A month's document id, such as `2026-12`. */
export const MONTH_ID = /^\d{4}-(0[1-9]|1[0-2])$/;
