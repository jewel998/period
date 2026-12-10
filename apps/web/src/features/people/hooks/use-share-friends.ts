import { useEffect } from "react";

import { useSessionStore } from "../../../stores/session-store.ts";
import { useBefriend } from "./use-friends.ts";
import { useShares } from "./use-shares.ts";

/** The shares, by id, whose other person has already been put on her list. It is kept on this device. */
const keyFor = (uid: string) => `period:befriended:${uid}`;

function readKnown(uid: string): Set<string> | null {
  try {
    const stored = localStorage.getItem(keyFor(uid));
    if (stored === null) return null;
    const parsed: unknown = JSON.parse(stored);
    return new Set(Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []);
  } catch {
    return null;
  }
}

function saveKnown(uid: string, known: ReadonlySet<string>) {
  try {
    localStorage.setItem(keyFor(uid), JSON.stringify([...known]));
  } catch {
    // Storage can be full or blocked. The person is then put on her list again the next time, which changes nothing.
  }
}

/**
 * Someone who accepts her invite becomes her friend, with no request. The one who accepts adds her at that moment. This
 * is her side: when a share of hers turns active, the person on the other end is put on her list, once. It draws nothing.
 *
 * It is once per share on purpose, so a friend she removes later does not come back while the share is still on. Shares
 * that were already active the first time this ran on the device are left as they were.
 */
export function useShareFriends(): void {
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const { mine } = useShares();
  const befriend = useBefriend();

  useEffect(() => {
    if (!uid || !mine.data) return;
    const active = mine.data.flatMap(({ share }) =>
      share.status === "active" && share.viewerUid
        ? [{ id: share.id, viewer: share.viewerUid }]
        : [],
    );
    const known = readKnown(uid);
    if (known === null) {
      saveKnown(uid, new Set(active.map((s) => s.id)));
      return;
    }
    const fresh = active.filter((s) => !known.has(s.id));
    if (fresh.length === 0) return;
    // Marked first, so a second pass while this one is running does not repeat it. A failure unmarks it for next time.
    saveKnown(uid, new Set([...known, ...fresh.map((s) => s.id)]));
    for (const { id, viewer } of fresh) {
      void befriend(viewer).then((result) => {
        if (result !== "failed") return;
        const now = readKnown(uid) ?? new Set<string>();
        now.delete(id);
        saveKnown(uid, now);
      });
    }
  }, [uid, mine.data, befriend]);
}
