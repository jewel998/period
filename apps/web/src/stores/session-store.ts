import type { SessionUser, SignInFailure } from "@period/firebase/types/auth";
import { create } from "zustand";

/** `not-set-up` means this copy of the app has no Firebase project in its config. Nothing about it is an error. */
export type AuthAvailability = "checking" | "ready" | "not-set-up";
export type SessionStatus = "unknown" | "signed-out" | "signing-in" | "signed-in";

type SessionState = {
  availability: AuthAvailability;
  status: SessionStatus;
  /** Only the id and the address. Names, profiles and the like are query data. */
  user: Pick<SessionUser, "uid" | "email"> | null;
  /** Why the last sign-in did not happen, until the next one starts. */
  failure: SignInFailure | null;
  /**
   * When she signed in during this visit, in milliseconds, or `null` if she did not (the SDK signed her in again from
   * the last visit). Turning on the most sensitive scope needs a recent one, and `null` never counts as recent.
   */
  signedInAtMs: number | null;
  ready: () => void;
  notSetUp: () => void;
  signInStarted: () => void;
  signInFailed: (reason: SignInFailure) => void;
  /** She just signed in or confirmed it is her, in a window. The SDK says nothing when the same person signs in again. */
  confirmedNow: () => void;
  /** The person signed in or out, as the SDK reports it. This also fires on start, for a returning person. */
  userChanged: (user: SessionUser | null) => void;
};

/** Who is signed in, and whether signing in is possible here at all. Not saved: the SDK keeps the session itself. */
export const useSessionStore = create<SessionState>()((set, get) => ({
  availability: "checking",
  status: "unknown",
  user: null,
  failure: null,
  signedInAtMs: null,
  ready: () => set({ availability: "ready" }),
  notSetUp: () => set({ availability: "not-set-up", status: "signed-out", user: null }),
  signInStarted: () => set({ status: "signing-in", failure: null }),
  signInFailed: (failure) => set({ status: "signed-out", failure }),
  confirmedNow: () => set({ signedInAtMs: Date.now() }),
  userChanged: (user) =>
    set(
      user
        ? {
            status: "signed-in",
            user: { uid: user.uid, email: user.email },
            failure: null,
            // Only a sign-in she just did counts as recent.
            signedInAtMs: get().status === "signing-in" ? Date.now() : get().signedInAtMs,
          }
        : { status: "signed-out", user: null, signedInAtMs: null },
    ),
}));
