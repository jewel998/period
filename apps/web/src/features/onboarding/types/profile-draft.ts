import type { LocalDate } from "@period/core/types/local-date";

/** What the profile step collects, before the avatar is chosen. */
export interface ProfileDraft {
  displayName: string;
  birthday: LocalDate;
  tracksCycle: boolean;
}
