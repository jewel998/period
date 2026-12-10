import type { AuthPorts, AuthService, SignInFailure, SignInResult } from "../types/auth.ts";

/** The `code` the Firebase SDK puts on its errors, such as "auth/popup-blocked". */
function codeOf(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("code" in error)) return null;
  return typeof error.code === "string" ? error.code : null;
}

const FAILURES: Record<string, SignInFailure> = {
  "auth/popup-blocked": "popup-blocked",
  "auth/popup-closed-by-user": "popup-closed",
  "auth/cancelled-popup-request": "popup-closed",
  "auth/network-request-failed": "offline",
  "auth/user-mismatch": "different-account",
  "auth/unauthorized-domain": "unavailable",
  "auth/operation-not-allowed": "unavailable",
  "auth/configuration-not-found": "unavailable",
  "auth/invalid-api-key": "unavailable",
  "auth/app-not-authorized": "unavailable",
};

/** What went wrong with a sign-in, from the SDK's error. An error it does not know is "unknown", never thrown on. */
export function failureOf(error: unknown): SignInFailure {
  const code = codeOf(error);
  return (code && FAILURES[code]) || "unknown";
}

/**
 * Sign-in as the app sees it. A failed sign-in is a result, not an exception, because a blocked window or a lost
 * connection is an ordinary thing that happens, and the screen has a sentence for each. Sign-out does throw: if it
 * fails, the person must not be told she is signed out.
 */
export function createAuthService(ports: AuthPorts): AuthService {
  return {
    observe: ports.watch,
    signIn: async (): Promise<SignInResult> => {
      try {
        await ports.signInWithGoogle();
        return { ok: true };
      } catch (error) {
        return { ok: false, reason: failureOf(error) };
      }
    },
    reauthenticate: async (): Promise<SignInResult> => {
      try {
        await ports.reauthenticateWithGoogle();
        return { ok: true };
      } catch (error) {
        return { ok: false, reason: failureOf(error) };
      }
    },
    signOut: ports.signOut,
  };
}
