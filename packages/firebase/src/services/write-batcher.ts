import type { DocData, DocStore, DocWrite } from "../types/doc-store.ts";
import { increment } from "../utils/field-op.ts";
import { joinPatches } from "../utils/merge-doc.ts";
import { manifestPath, type OwnerDoc } from "../utils/owner-docs.ts";

/** The version written into every document. The rules require it, and reading migrates older ones. */
const DOC_VERSION = 1;

export const DEFAULT_FLUSH_DELAY_MS = 400;

export interface WriteBatcherPorts {
  store: DocStore;
  uid: string;
  /** Runs `run` after `ms`, and returns a function that cancels it. Tests pass a fake clock. */
  later: (run: () => void, ms: number) => () => void;
  /** Writes sent and not yet taken by the server, so the interface can say "saving". */
  onPending: (count: number) => void;
  /** Called once everything sent has been taken by the server. */
  onSynced: () => void;
  /** A batch the server refused. This device already shows the change reverted. */
  onRejected: (error: unknown) => void;
  delayMs?: number;
}

export interface WriteBatcher {
  /** Holds a change to one document. Changes to the same document made close together become one write. */
  queue: (doc: OwnerDoc, patch: DocData) => void;
  /** Sends everything held, now. Resolves when the batch is in this device's cache, not when the server has it. */
  flush: () => Promise<void>;
  /** Whether a change to this document is held and not yet sent. */
  holds: (path: string) => boolean;
  /** Whether any change is held and not yet sent. */
  hasHeld: () => boolean;
  /** Stops the timer. Anything still held is dropped, so call `flush` first. */
  stop: () => void;
}

/**
 * Collects the owner's changes and writes them as one batch, after a short quiet moment, when a sheet closes, or when
 * the page is hidden (the caller calls `flush` for the last two). Every document in the batch gets `rev` one higher,
 * and the manifest's counters for those documents go up by one in the same batch. So any other device that is
 * watching the manifest learns which documents changed, and this device's own counters stay equal to its cache.
 */
export function createWriteBatcher(ports: WriteBatcherPorts): WriteBatcher {
  const { store, uid, later, onPending, onSynced, onRejected } = ports;
  const delayMs = ports.delayMs ?? DEFAULT_FLUSH_DELAY_MS;
  const held = new Map<string, { doc: OwnerDoc; patch: DocData }>();
  let cancelTimer: (() => void) | null = null;
  let pending = 0;

  function settled(error: unknown, failed: boolean) {
    pending -= 1;
    if (failed) onRejected(error);
    onPending(pending);
    if (pending === 0 && !failed) onSynced();
  }

  function flush(): Promise<void> {
    cancelTimer?.();
    cancelTimer = null;
    if (held.size === 0) return Promise.resolve();

    const writes: DocWrite[] = [];
    const counters: Record<string, ReturnType<typeof increment>> = {};
    for (const { doc, patch } of held.values()) {
      writes.push({ path: doc.path, data: { ...patch, v: DOC_VERSION, rev: increment(1) } });
      counters[doc.key] = increment(1);
    }
    writes.push({ path: manifestPath(uid), data: { v: DOC_VERSION, rev: counters } });
    held.clear();

    pending += 1;
    onPending(pending);
    // The batch is in this device's cache as soon as `commit` is called. The promise it returns is the server's answer.
    store.commit(writes).then(
      () => settled(null, false),
      (error: unknown) => settled(error, true),
    );
    return Promise.resolve();
  }

  return {
    queue(doc, patch) {
      const existing = held.get(doc.path);
      held.set(doc.path, { doc, patch: existing ? joinPatches(existing.patch, patch) : patch });
      cancelTimer?.();
      cancelTimer = later(() => void flush(), delayMs);
    },
    flush,
    holds: (path) => held.has(path),
    hasHeld: () => held.size > 0,
    stop() {
      cancelTimer?.();
      cancelTimer = null;
    },
  };
}
