import type { FirebaseConfig } from "@period/firebase/types/firebase-config";

import { readFirebaseConfig } from "./read-firebase-config.ts";

/** The config of this build, or `null` when it has none (the env file is empty), which is not an error. */
export function readAppFirebaseConfig(): FirebaseConfig | null {
  try {
    return readFirebaseConfig(import.meta.env).firebase;
  } catch {
    return null;
  }
}
