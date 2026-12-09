import type { MoodCategory, PublicIdentity } from "./profile.ts";

/**
 * What a friend can read while you are online: `users/{uid}/presence`. Written by the owner only.
 * `mood` is the mood she logged today, never a prediction, and `null` when she has not logged one,
 * has switched mood sharing off, or is appearing offline.
 */
export interface Presence {
  /** Milliseconds since the epoch of the last heartbeat. 0 means appearing offline. */
  lastSeenMs: number;
  mood: MoodCategory | null;
}

/** What the friends strip draws for one friend. */
export interface FriendView {
  identity: PublicIdentity;
  online: boolean;
  /** `null` whenever the friend is offline, even if a mood is still in the cache. */
  mood: MoodCategory | null;
}
