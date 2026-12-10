import { MOOD_VISIBLE_HOURS, ONLINE_WINDOW_SECONDS } from "../../constants/friends.ts";
import type { FriendView, Presence } from "../../types/friends.ts";
import type { MoodCategory, PublicIdentity } from "../../types/profile.ts";

export function isOnline(presence: Presence | null, nowMs: number): boolean {
  if (presence === null || presence.lastSeenMs <= 0) return false;
  const age = nowMs - presence.lastSeenMs;
  // A time slightly in the future (clock differences) still counts as just now.
  return age < ONLINE_WINDOW_SECONDS * 1000;
}

/** The mood she shared, if it is still fresh. Whether she is online makes no difference. */
export function freshMood(presence: Presence | null, nowMs: number): MoodCategory | null {
  if (presence === null || presence.mood === null || presence.moodAtMs === null) return null;
  const age = nowMs - presence.moodAtMs;
  // A time slightly in the future (clock differences) still counts as just now.
  return age < MOOD_VISIBLE_HOURS * 3_600_000 ? presence.mood : null;
}

/**
 * What to show for a friend. Whether she is online is one thing, the dot. The mood she shared is another: it shows
 * whenever it is fresh, because it is hers to share all the time. With no presence at all, or a mood gone stale, the
 * friend appears as their calm avatar.
 */
export function viewFriend(
  identity: PublicIdentity,
  presence: Presence | null,
  nowMs: number,
): FriendView {
  const online = isOnline(presence, nowMs);
  return { identity, online, mood: freshMood(presence, nowMs) };
}

export interface PresenceInput {
  nowMs: number;
  /** She chose "appear offline", or the app has gone to the background. Only the online dot goes, not her mood. */
  appearOffline: boolean;
  /** Her switch "friends can see my mood". */
  shareMood: boolean;
  /** The mood she logged today. A prediction must never be passed here. */
  loggedMoodToday: MoodCategory | null;
}

/**
 * The one document a person writes about herself for friends. The type of `loggedMoodToday` is the
 * guard: predicted moods come from her cycle phase and would tell friends about her cycle.
 */
export function buildPresence(input: PresenceInput): Presence {
  const mood = input.shareMood ? input.loggedMoodToday : null;
  return {
    lastSeenMs: input.appearOffline ? 0 : input.nowMs,
    mood,
    moodAtMs: mood === null ? null : input.nowMs,
  };
}
