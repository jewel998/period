import type { AuthService } from "@period/firebase/types/auth";
import type { FirebaseConfig } from "@period/firebase/types/firebase-config";
import { useEffect } from "react";

import { useSessionStore } from "../stores/session-store.ts";
import { readFirebaseConfig } from "../utils/read-firebase-config.ts";

/** The config of this build, or `null` when it has none (the env file is empty), which is not an error. */
function readConfig(): FirebaseConfig | null {
  try {
    return readFirebaseConfig(import.meta.env).firebase;
  } catch {
    return null;
  }
}

/** The Firebase SDK is loaded the first time anything needs it, so the first screen never waits for it. */
let loading: Promise<AuthService | null> | null = null;
function loadAuth(): Promise<AuthService | null> {
  loading ??= (async () => {
    const config = readConfig();
    if (!config) return null;
    const { createFirebaseAuth } = await import("@period/firebase/services/firebase-auth");
    return createFirebaseAuth(config);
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
    if (!readConfig()) {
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

async function signIn() {
  const session = useSessionStore.getState();
  session.signInStarted();
  const service = await loadAuth();
  if (!service) {
    session.signInFailed("unavailable");
    return;
  }
  const result = await service.signIn();
  // On success the SDK reports the person, which sets the signed-in state.
  if (!result.ok) session.signInFailed(result.reason);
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
  return { availability, status, email: user?.email ?? null, failure, signIn, signOut };
}
