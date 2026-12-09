import type { CyclePattern } from "@period/core/types/cycle-pattern";
import type { CycleProfile } from "@period/core/types/cycle-profile";
import type { DayEntry } from "@period/core/types/day-entry";
import type { MoodLog } from "@period/core/types/mood";
import type { UserProfile } from "@period/core/types/profile";

/** Everything about her that is kept in her account, as the device holds it now. */
export interface LocalSnapshot {
  profile: UserProfile | null;
  cycleProfile: CycleProfile | null;
  days: readonly DayEntry[];
  moods: readonly MoodLog[];
  pattern: CyclePattern | null;
}

/**
 * Something that came from her account, in the shape the device stores it. It is not checked yet: the app
 * runs it through the same checks as anything read from the device, so a damaged document is dropped.
 */
export type RemoteChange =
  | { kind: "profile"; stored: unknown }
  | { kind: "cycle-profile"; stored: unknown }
  | { kind: "pattern"; stored: unknown }
  /** Every logged day and mood of one month (`2026-12`), as the account holds them. */
  | { kind: "month"; month: string; days: unknown[]; moods: unknown[] };

/**
 * How a change from the account meets what is on the device.
 * `replace`: the account's version is used. `fill`: the device's version is kept, and the account only adds what the
 * device does not have.
 */
export type ApplyMode = "replace" | "fill";

export interface ApplyResult {
  keptNewer: boolean;
}

/** What the sync needs from the app's stores. The stores sit behind it, so the sync and its tests never touch them. */
export interface OwnerLocalPort {
  snapshot: () => LocalSnapshot;
  /** Calls `listener` after any change to the data above, however it came about. Returns a stop function. */
  subscribe: (listener: () => void) => () => void;
  /**
   * Takes a change from the account. `keptNewer` says the device kept a day or mood of its own because it was changed
   * later than the account's version, so the account's copy is out of date and the device should send its own.
   */
  apply: (change: RemoteChange, mode: ApplyMode) => ApplyResult | void;
  /** Removes everything above from the device. Used when she chooses her account's data over the device's. */
  clear: () => void;
}

/**
 * Where the sync is.
 * `idle`: not started. `unreadable`: the account holds her profile and the device could not read it. `restoring`: the first look at the account, to see whether it already holds her data.
 * `offline`: the first sync needs the network, and will go on when it is back.
 * `needs-choice`: the device and the account both have data, so she picks. `syncing`: working as normal.
 */
export type OwnerSyncState =
  | "idle"
  | "restoring"
  | "unreadable"
  | "offline"
  | "needs-choice"
  | "syncing";

export type OwnerSyncChoice = "combine" | "account";
