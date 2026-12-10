import type { MoodCategory, PublicIdentity } from "./profile.ts";

/**
 * What a friend can read about her: her presence document. Written by the owner only.
 * `mood` is the mood she logged today, never a prediction, and `null` when she has not logged one or has switched mood
 * sharing off. It does not depend on whether she is online: a friend sees it whenever it is fresh.
 */
export interface Presence {
  /** Milliseconds since the epoch of the last heartbeat. 0 means she is not here now, or is appearing offline. */
  lastSeenMs: number;
  mood: MoodCategory | null;
  /** When she last wrote that mood, in milliseconds, or `null` with no mood. It says how fresh the mood is. */
  moodAtMs: number | null;
}

/** What the friends strip draws for one friend. */
export interface FriendView {
  identity: PublicIdentity;
  online: boolean;
  /** The mood she shared, while it is fresh, whether or not she is online. `null` when none, or when it has gone stale. */
  mood: MoodCategory | null;
}
