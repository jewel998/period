import type { Presence } from "@period/core/types/friends";
import type { DocData } from "@period/firebase/types/doc-store";
import type { StripFriend } from "@period/ui/components/friend-strip";

import { avatarFromIdentity, nameFromIdentity } from "./view-lines.ts";

/**
 * A friend as the strip draws one. A card that has no name or no avatar the app can draw is left out, because it came
 * from someone else's phone and is not trusted until it is checked.
 */
export function stripFriend(
  uid: string,
  card: DocData,
  presence: Presence | null,
): StripFriend | null {
  const displayName = nameFromIdentity(card);
  const avatar = avatarFromIdentity(card);
  return displayName && avatar ? { id: uid, identity: { displayName, avatar }, presence } : null;
}
