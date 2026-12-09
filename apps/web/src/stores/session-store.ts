import { create } from "zustand";

export type SessionStatus = "signed-out" | "signing-in" | "signed-in";

type SessionState = {
  status: SessionStatus;
  /** The signed-in person's id. `null` unless `status` is "signed-in". */
  uid: string | null;
  startSignIn: () => void;
  signedIn: (uid: string) => void;
  signedOut: () => void;
};

/** Who is signed in. Only the id and the status: names, profiles and the like are query data. */
export const useSessionStore = create<SessionState>()((set) => ({
  status: "signed-out",
  uid: null,
  startSignIn: () => set({ status: "signing-in", uid: null }),
  signedIn: (uid) => set({ status: "signed-in", uid }),
  signedOut: () => set({ status: "signed-out", uid: null }),
}));
