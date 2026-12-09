import { MONTH_ID, type SETTINGS_DOCS } from "../constants/owner-docs.ts";

export type SettingsDocName = (typeof SETTINGS_DOCS)[number];

/** One of the owner's documents: where it is stored, and the name of its counter in the manifest. */
export interface OwnerDoc {
  path: string;
  /** The key in the manifest's `rev` map, for example `2026-12` or `settings-cycle`. */
  key: string;
}

export function manifestPath(uid: string): string {
  return `users/${uid}/meta/manifest`;
}

export function settingsDoc(uid: string, name: SettingsDocName): OwnerDoc {
  return { path: `users/${uid}/settings/${name}`, key: `settings-${name}` };
}

export function profileDoc(uid: string): OwnerDoc {
  return { path: `users/${uid}/profile/main`, key: "profile" };
}

export function patternsDoc(uid: string): OwnerDoc {
  return { path: `users/${uid}/patterns/cycle-history`, key: "patterns" };
}

/** @param month a month such as `2026-12`. */
export function monthDoc(uid: string, month: string): OwnerDoc {
  if (!MONTH_ID.test(month)) throw new Error(`Not a month: ${month}`);
  return { path: `users/${uid}/months/${month}`, key: month };
}
