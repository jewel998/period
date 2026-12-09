import type { LocalDate } from "@period/core/types/local-date";
import type { Avatar, UserProfile } from "@period/core/types/profile";
import { checkProfile } from "@period/core/utils/profile/profile-rules";

/**
 * A profile read back from storage, or `null` if it is damaged, from an older version, or no longer
 * valid. It checks the shape first, then the same rules a new profile must pass, so corrupt data is
 * dropped and the person is asked again, never trusted and never thrown on.
 */
export function parseStoredProfile(raw: unknown, today: LocalDate): UserProfile | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  if (
    typeof record.displayName !== "string" ||
    typeof record.birthday !== "string" ||
    typeof record.tracksCycle !== "boolean" ||
    typeof record.avatar !== "object" ||
    record.avatar === null
  ) {
    return null;
  }
  const profile: UserProfile = {
    displayName: record.displayName,
    birthday: record.birthday,
    tracksCycle: record.tracksCycle,
    avatar: record.avatar as Avatar,
  };
  return checkProfile(profile, today).length === 0 ? profile : null;
}
