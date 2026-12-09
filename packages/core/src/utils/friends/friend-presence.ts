import { ONLINE_WINDOW_SECONDS } from "../../constants/friends.ts";
import type { FriendView, Presence } from "../../types/friends.ts";
import type { MoodCategory, PublicIdentity } from "../../types/profile.ts";

export function isOnline(presence: Presence | null, nowMs: number): boolean {
  if (presence === null || presence.lastSeenMs <= 0) return false;
  const age = nowMs - presence.lastSeenMs;
  // A time slightly in the future (clock differences) still counts as just now.
  return age < ONLINE_WINDOW_SECONDS * 1000;
}

/**
 * What to show for a friend. Offline, or with no presence at all, the friend appears as their calm
 * avatar with no mood, whatever an old cached document says.
 */
export function viewFriend(
  identity: PublicIdentity,
  presence: Presence | null,
  nowMs: number,
): FriendView {
  const online = isOnline(presence, nowMs);
  return { identity, online, mood: online ? (presence?.mood ?? null) : null };
}

export interface PresenceInput {
  nowMs: number;
  /** She chose "appear offline". */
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
  if (input.appearOffline) return { lastSeenMs: 0, mood: null };
  return {
    lastSeenMs: input.nowMs,
    mood: input.shareMood ? input.loggedMoodToday : null,
  };
}
