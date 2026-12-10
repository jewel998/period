import { isRecentSignIn } from "@period/core/utils/access/access-policy";
import type { AuthService, SignInFailure } from "@period/firebase/types/auth";
import { useEffect } from "react";

import { useSessionStore } from "../stores/session-store.ts";
import { readAppFirebaseConfig } from "../utils/app-firebase-config.ts";

/** The Firebase SDK is loaded the first time anything needs it, so the first screen never waits for it. */
let loading: Promise<AuthService | null> | null = null;
/** The sign-in, once it has loaded. A press that comes after this opens the sign-in window at once. */
let loaded: AuthService | null = null;
function loadAuth(): Promise<AuthService | null> {
  loading ??= (async () => {
    const config = readAppFirebaseConfig();
    if (!config) return null;
    const { createFirebaseAuth } = await import("@period/firebase/services/firebase-auth");
    loaded = createFirebaseAuth(config);
    return loaded;
  })();
  return loading;
}

/**
 * Starts listening for who is signed in, once, from the app's top. A returning person is signed in again by the SDK
 * without a network call, so the app opens straight into her account even offline. Without a Firebase project in
 * the config nothing is loaded and the app works exactly as it did, signed out.
 */
export function useRegisterAuth(): void {
  useEffect(() => {
    const session = useSessionStore.getState();
    if (!readAppFirebaseConfig()) {
      session.notSetUp();
      return undefined;
    }
    let stop: (() => void) | undefined;
    let cancelled = false;
    void loadAuth().then((service) => {
      if (cancelled || !service) return;
      session.ready();
      stop = service.observe(session.userChanged);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
}

/** How long a sign-in window may stay open with no answer before the screen gives up and says so. */
const SIGN_IN_PATIENCE_MS = 120_000;

/**
 * Opens the Google sign-in window. Safari on an iPhone only lets a window open in the very moment of a tap, so when the
 * sign-in has already loaded, which it has by the time anyone taps, nothing is awaited before the window opens. If the
 * window never gives an answer, the button is given back with a sentence and not left spinning for good.
 */
function signIn(): Promise<void> {
  const session = useSessionStore.getState();
  session.signInStarted();
  const run = (service: AuthService | null): Promise<void> => {
    if (!service) {
      session.signInFailed("unavailable");
      return Promise.resolve();
    }
    const answer = service.signIn().then((result) => {
      // On success the SDK reports the person, which sets the signed-in state.
      if (!result.ok) session.signInFailed(result.reason);
      else session.confirmedNow();
    });
    const giveUp = new Promise<void>((resolve) => {
      setTimeout(() => {
        if (useSessionStore.getState().status === "signing-in") session.signInFailed("unknown");
        resolve();
      }, SIGN_IN_PATIENCE_MS);
    });
    return Promise.race([answer, giveUp]);
  };
  return loaded ? run(loaded) : loadAuth().then(run);
}

function reauthenticate(service: AuthService | null): Promise<SignInFailure | null> {
  if (!service) return Promise.resolve("unavailable");
  return service.reauthenticate().then((result) => {
    if (!result.ok) return result.reason;
    useSessionStore.getState().confirmedNow();
    return null;
  });
}

/**
 * Asks the person who is signed in to prove it is her again, in a window, for the things that need a recent sign-in. It
 * gives back why it did not happen, or `null` when it did. Like the sign-in window, it is opened with no wait first,
 * because Safari on an iPhone only opens a window in the moment of a tap.
 */
function confirmIt(): Promise<SignInFailure | null> {
  return loaded ? reauthenticate(loaded) : loadAuth().then(reauthenticate);
}

/** Whether she signed in, or confirmed it is her, recently enough for the things that ask for it. */
function signedInRecently(): boolean {
  return isRecentSignIn(useSessionStore.getState().signedInAtMs, Date.now());
}

async function signOut() {
  const service = await loadAuth();
  try {
    await service?.signOut();
  } catch {
    useSessionStore.getState().signInFailed("unknown");
  }
}

/** The session, and the two things she can do about it. */
export function useAuth() {
  const availability = useSessionStore((s) => s.availability);
  const status = useSessionStore((s) => s.status);
  const user = useSessionStore((s) => s.user);
  const failure = useSessionStore((s) => s.failure);
  return {
    availability,
    status,
    email: user?.email ?? null,
    failure,
    signIn,
    signOut,
    confirmIt,
    signedInRecently,
  };
}
