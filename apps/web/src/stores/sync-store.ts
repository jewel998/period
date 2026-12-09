import { create } from "zustand";

type SyncState = {
  /** Writes made on this device that the server has not confirmed yet. */
  pending: number;
  /** When the server last confirmed everything, in milliseconds, or `null` if it has not yet. */
  lastSyncedMs: number | null;
  errors: readonly string[];
  setPending: (count: number) => void;
  markSynced: (atMs: number) => void;
  addError: (message: string) => void;
  clearErrors: () => void;
};

/** How well the device and the server agree. Fed by Firestore snapshot metadata once it is connected. */
export const useSyncStore = create<SyncState>()((set) => ({
  pending: 0,
  lastSyncedMs: null,
  errors: [],
  setPending: (pending) => set({ pending: Math.max(0, pending) }),
  markSynced: (lastSyncedMs) => set({ lastSyncedMs, pending: 0 }),
  addError: (message) => set((s) => ({ errors: [...s.errors, message] })),
  clearErrors: () => set({ errors: [] }),
}));
