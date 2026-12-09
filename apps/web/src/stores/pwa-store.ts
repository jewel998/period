import { create } from "zustand";

/** The browser's install offer. It is not in TypeScript's library, so only what the app uses is described. */
export interface InstallOffer {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type PwaState = {
  /** A new version has been downloaded and waits for her to accept it. */
  needRefresh: boolean;
  /** The app is cached and works offline. Said once, then dismissed. */
  offlineReady: boolean;
  /** Present on Android and desktop Chrome while the app can be installed. */
  installOffer: InstallOffer | null;
  /** Switches to the waiting version and reloads. Set when the worker is registered. */
  applyUpdate: () => Promise<void>;
  set: (patch: Partial<Omit<PwaState, "set">>) => void;
};

/** What the service worker and the browser tell the app: updates, offline readiness, installing. */
export const usePwaStore = create<PwaState>()((set) => ({
  needRefresh: false,
  offlineReady: false,
  installOffer: null,
  applyUpdate: () => Promise.resolve(),
  set: (patch) => set(patch),
}));
