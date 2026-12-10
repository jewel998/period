/** Who is signed in. Only what the app needs: the id, and the address for the sharing checks. */
export interface SessionUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

/** Why a sign-in did not happen, in words the interface can turn into a plain sentence. */
export type SignInFailure =
  /** The browser stopped the sign-in window from opening. */
  | "popup-blocked"
  /** She closed the window, or started a second sign-in over the first. Not an error. */
  | "popup-closed"
  | "offline"
  /** The project is not set up for this sign-in, such as an unlisted domain. Nothing she can fix. */
  | "unavailable"
  | "unknown";

export type SignInResult = { ok: true } | { ok: false; reason: SignInFailure };

/** What the app asks of sign-in. The Firebase SDK sits behind it, so the app and its tests never touch the SDK. */
export interface AuthService {
  /** Calls `listener` now and whenever the person signs in or out. Returns a function that stops listening. */
  observe: (listener: (user: SessionUser | null) => void) => () => void;
  signIn: () => Promise<SignInResult>;
  signOut: () => Promise<void>;
}

/** The three SDK calls the service is built on. Tests pass plain functions here. */
export interface AuthPorts {
  watch: (listener: (user: SessionUser | null) => void) => () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
