import { createOwnerBridge } from "@period/firebase/services/owner-bridge";
import { createWriteBatcher, type WriteBatcher } from "@period/firebase/services/write-batcher";
import type { DocData, DocStore } from "@period/firebase/types/doc-store";
import {
  manifestPath,
  monthDoc,
  patternsDoc,
  profileDoc,
  settingsDoc,
  type OwnerDoc,
} from "@period/firebase/utils/owner-docs";

import type {
  ApplyMode,
  LocalSnapshot,
  OwnerLocalPort,
  OwnerSyncChoice,
  OwnerSyncState,
  RemoteChange,
} from "../types/owner-sync.ts";
import { EMPTY_SNAPSHOT, hasLocalData, localChanges } from "../utils/local-changes.ts";
import {
  daysFromMonth,
  moodsFromMonth,
  patternFromDoc,
  withoutBookkeeping,
} from "../utils/owner-documents.ts";

export interface OwnerSyncPorts {
  store: DocStore;
  uid: string;
  local: OwnerLocalPort;
  /** The months the calendar can show, such as `2026-12`. Only these are kept in step with the account. */
  months: () => readonly string[];
  /** Whether this device has already settled which data wins for this account. Kept on the device. */
  wasSettled: () => boolean;
  markSettled: () => void;
  later: (run: () => void, ms: number) => () => void;
  onState: (state: OwnerSyncState) => void;
  onPending: (count: number) => void;
  onSynced: () => void;
  /** A batch the account refused. The device shows the change taken back. */
  onRejected: (error: unknown) => void;
  onError: (error: unknown) => void;
}

export interface OwnerSync {
  /** Decides how to begin. Safe to call again after `offline`, for example when the network is back. */
  start: () => Promise<void>;
  /** Her answer when the device and the account both have data. */
  choose: (choice: OwnerSyncChoice) => Promise<void>;
  /** Asks again about the months now on show, after the date moves on. */
  refresh: () => void;
  /** Sends what is held, for when a sheet closes or the page is hidden. */
  flush: () => Promise<void>;
  stop: () => void;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A document from the account, as the change the app is told about. */
function toChange(doc: OwnerDoc, data: DocData): RemoteChange {
  if (doc.key === "profile") return { kind: "profile", stored: withoutBookkeeping(data) };
  if (doc.key === "settings-cycle") {
    return { kind: "cycle-profile", stored: withoutBookkeeping(data) };
  }
  if (doc.key === "patterns") return { kind: "pattern", stored: patternFromDoc(data) };
  const month = doc.key;
  return {
    kind: "month",
    month,
    days: daysFromMonth(month, data),
    moods: moodsFromMonth(month, data),
  };
}

/**
 * Keeps the app's data and her account in step, in both directions, while she is signed in.
 *
 * Starting: if this device has never settled with this account, it first looks at the account. An empty account
 * gets the device's data. An empty device takes the account's. If both have data, nothing happens until she
 * chooses: combine them (the device's version wins where both have the same thing and nothing is lost), or use the
 * account's data (the device's own is replaced). Nothing is ever deleted from the account by this.
 *
 * After that, each change on the device is written to the account, and each change another device makes arrives
 * through the manifest. A change arriving from the account is never written back.
 */
export function createOwnerSync(ports: OwnerSyncPorts): OwnerSync {
  const { store, uid, local, onState } = ports;
  let batcher: WriteBatcher | null = null;
  let stopWatching: (() => void) | null = null;
  let stopLocal: (() => void) | null = null;
  let refreshBridge: (() => void) | null = null;
  /** The device's data as last written to the account or taken from it. Changes are the difference to this. */
  let known: LocalSnapshot = EMPTY_SNAPSHOT;
  let applying = false;

  const wantedDocs = (): OwnerDoc[] => [
    profileDoc(uid),
    settingsDoc(uid, "cycle"),
    patternsDoc(uid),
    ...ports.months().map((month) => monthDoc(uid, month)),
  ];

  /** Hands what came from the account to the app, without it being written back. */
  function take(doc: OwnerDoc, data: DocData | null, mode: ApplyMode) {
    // A document the account does not have says nothing, and must never empty what is on the device.
    if (!data) return;
    applying = true;
    try {
      local.apply(toChange(doc, data), mode);
    } finally {
      applying = false;
      known = local.snapshot();
    }
  }

  function writeAllLocal(b: WriteBatcher) {
    const snapshot = local.snapshot();
    // The first upload covers every month on the device, not only the ones on show.
    for (const change of localChanges(uid, EMPTY_SNAPSHOT, snapshot))
      b.queue(change.doc, change.patch);
    known = snapshot;
  }

  function begin(): WriteBatcher {
    const b = createWriteBatcher({
      store,
      uid,
      later: ports.later,
      onPending: ports.onPending,
      onSynced: ports.onSynced,
      onRejected: ports.onRejected,
    });
    batcher = b;
    known = local.snapshot();

    stopLocal = local.subscribe(() => {
      if (applying) return;
      const next = local.snapshot();
      for (const change of localChanges(uid, known, next)) b.queue(change.doc, change.patch);
      known = next;
    });

    const bridge = createOwnerBridge({
      store,
      uid,
      wanted: wantedDocs,
      // A document with a change still waiting to be sent is skipped: the account's copy is older than the device's.
      // The change arrives, with the account's, once it has been sent and the manifest counter has moved.
      onDoc: (doc, data) => {
        if (!b.holds(doc.path)) take(doc, data, "replace");
      },
      onError: ports.onError,
    });
    refreshBridge = bridge.refresh;
    stopWatching = bridge.start();
    onState("syncing");
    return b;
  }

  /** Reads every wanted document the account has, and applies it. */
  async function pullAll(mode: ApplyMode) {
    const manifest = await store.read(manifestPath(uid), "server");
    const counters = isRecord(manifest?.rev) ? manifest.rev : {};
    for (const doc of wantedDocs()) {
      if (!(doc.key in counters)) continue;
      take(doc, await store.read(doc.path, "server"), mode);
    }
  }

  return {
    async start() {
      if (ports.wasSettled()) {
        begin();
        return;
      }
      let manifest: DocData | null;
      try {
        manifest = await store.read(manifestPath(uid), "server");
      } catch {
        // The first look at the account needs the network. It starts again when the app calls this again.
        onState("offline");
        return;
      }
      const accountHasData = isRecord(manifest?.rev) && Object.keys(manifest.rev).length > 0;
      const deviceHasData = hasLocalData(local.snapshot());

      if (accountHasData && deviceHasData) {
        onState("needs-choice");
        return;
      }
      const b = begin();
      if (!accountHasData) {
        writeAllLocal(b);
        await b.flush();
      }
      ports.markSettled();
    },

    async choose(choice) {
      try {
        if (choice === "account") {
          local.clear();
          await pullAll("replace");
        } else {
          await pullAll("fill");
        }
      } catch (error) {
        // The account could not be read, so nothing has been changed and she can choose again.
        ports.onError(error);
        onState("offline");
        return;
      }
      const b = begin();
      if (choice === "combine") {
        writeAllLocal(b);
        await b.flush();
      }
      ports.markSettled();
    },

    refresh: () => refreshBridge?.(),
    flush: () => batcher?.flush() ?? Promise.resolve(),
    stop() {
      stopWatching?.();
      stopLocal?.();
      batcher?.stop();
      stopWatching = null;
      stopLocal = null;
      batcher = null;
      refreshBridge = null;
    },
  };
}
