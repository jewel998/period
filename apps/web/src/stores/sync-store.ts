import type { OwnerSyncState } from "@period/data/types/owner-sync";
import { create } from "zustand";

type SyncState = {
  /** Where the account sync is. `idle` while signed out. */
  state: OwnerSyncState;
  /** Writes made on this device that the server has not confirmed yet. */
  pending: number;
  /** When the server last confirmed everything, in milliseconds, or `null` if it has not yet. */
  lastSyncedMs: number | null;
  errors: readonly string[];
  setState: (state: OwnerSyncState) => void;
  setPending: (count: number) => void;
  markSynced: (atMs: number) => void;
  addError: (message: string) => void;
  clearErrors: () => void;
};

/** How well the device and the server agree. Fed by Firestore snapshot metadata once it is connected. */
export const useSyncStore = create<SyncState>()((set) => ({
  state: "idle",
  pending: 0,
  lastSyncedMs: null,
  errors: [],
  setState: (state) => set({ state }),
  setPending: (pending) => set({ pending: Math.max(0, pending) }),
  markSynced: (lastSyncedMs) => set({ lastSyncedMs, pending: 0 }),
  addError: (message) => set((s) => ({ errors: [...s.errors, message].slice(-5) })),
  clearErrors: () => set({ errors: [] }),
}));
