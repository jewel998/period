import type { OwnerSync } from "@period/data/services/owner-sync";
import type { OwnerSyncChoice } from "@period/data/types/owner-sync";
import { useEffect } from "react";

import { useClockStore } from "../stores/clock-store.ts";
import { ownerLocal } from "../stores/owner-local.ts";
import { useSessionStore } from "../stores/session-store.ts";
import { useSyncStore } from "../stores/sync-store.ts";
import { readAppFirebaseConfig } from "../utils/app-firebase-config.ts";
import { calendarMonths } from "../utils/calendar-months.ts";

/** Which account this device has already settled with. Another account on the same device is settled afresh. */
export const SYNC_SETTLED_KEY = "period:sync-settled";

/**
 * Set while the device may hold a change the account has not confirmed: she changed something while the sync was not
 * running (signed out, offline, or before it had started), or the page closed before the account took it. The next
 * start then meets the account first, so a change made offline on two devices ends up on both.
 */
export const SYNC_DIRTY_KEY = "period:sync-dirty";

const isDirty = () => localStorage.getItem(SYNC_DIRTY_KEY) === "1";
function setDirty(dirty: boolean) {
  try {
    if (dirty === isDirty()) return;
    if (dirty) localStorage.setItem(SYNC_DIRTY_KEY, "1");
    else localStorage.removeItem(SYNC_DIRTY_KEY);
  } catch {
    // Storage can be full or blocked. The sync still works, and the next start just does not meet the account first.
  }
}

/** The running sync, so the Account section can pass on her choice. `null` while signed out. */
let active: OwnerSync | null = null;

/** Her answer when the device and her account both have data. */
export function chooseSync(choice: OwnerSyncChoice): Promise<void> {
  return active?.choose(choice) ?? Promise.resolve();
}

/** Looks at her account again, for example after a failed first look. */
export function retryOwnerSync(): Promise<void> {
  return active?.start() ?? Promise.resolve();
}

/**
 * Keeps her data and her account in step while she is signed in, from the app's top. The Firestore SDK and the sync are
 * loaded only then, so the first screen never waits for them, and a signed-out person never downloads them.
 */
export function useRegisterOwnerSync(): void {
  const status = useSessionStore((s) => s.status);
  const uid = useSessionStore((s) => s.user?.uid ?? null);

  // Anything she changes while no sync is running has not reached her account, so the device is marked.
  useEffect(
    () =>
      ownerLocal.subscribe(() => {
        if (active === null) setDirty(true);
      }),
    [],
  );

  useEffect(() => {
    const config = readAppFirebaseConfig();
    if (status !== "signed-in" || !uid || !config) return undefined;
    const sync = useSyncStore.getState();
    let cancelled = false;
    let running: OwnerSync | null = null;

    void (async () => {
      const [{ createOwnerSync }, { createFirestoreStore }] = await Promise.all([
        import("@period/data/services/owner-sync"),
        import("@period/firebase/services/firestore-store"),
      ]);
      if (cancelled) return;
      running = createOwnerSync({
        store: createFirestoreStore(config),
        uid,
        local: ownerLocal,
        months: () => calendarMonths(useClockStore.getState().today),
        wasSettled: () => localStorage.getItem(SYNC_SETTLED_KEY) === uid,
        markSettled: () => localStorage.setItem(SYNC_SETTLED_KEY, uid),
        deviceOwner: () => localStorage.getItem(SYNC_SETTLED_KEY),
        isDirty,
        setDirty,
        later: (run, ms) => {
          const timer = setTimeout(run, ms);
          return () => clearTimeout(timer);
        },
        onState: sync.setState,
        onPending: sync.setPending,
        onSynced: () => sync.markSynced(Date.now()),
        onRejected: () => sync.addError("rejected"),
        onError: () => sync.addError("unreachable"),
      });
      active = running;
      await running.start();
    })().catch(() => sync.addError("unreachable"));

    const flush = () => void running?.flush();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onOnline = () => {
      if (useSyncStore.getState().state === "offline") void running?.start();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", onOnline);
    // The months on show move with the date, so the sync is asked again about them.
    const stopClock = useClockStore.subscribe((state, previous) => {
      if (state.today !== previous.today) running?.refresh();
    });

    return () => {
      stopClock();
      cancelled = true;
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", onOnline);
      running?.stop();
      if (active === running) active = null;
      sync.setState("idle");
    };
  }, [status, uid]);
}
