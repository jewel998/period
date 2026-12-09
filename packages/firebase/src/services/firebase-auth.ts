import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";

import type { AuthService, SessionUser } from "../types/auth.ts";
import type { FirebaseConfig } from "../types/firebase-config.ts";
import { createAuthService } from "./auth-service.ts";

/** The app is named, so another page on the same site that also uses Firebase can never share its state. */
const APP_NAME = "period";

function sessionUser(user: User): SessionUser {
  return { uid: user.uid, email: user.email, emailVerified: user.emailVerified };
}

/**
 * Google sign-in with a popup, kept in the browser's IndexedDB, so a returning person opens straight into the
 * app, even offline. This is the only file that touches the Firebase Auth SDK. The SDK is loaded when this module
 * is, so the app loads it after it has drawn its first screen.
 */
export function createFirebaseAuth(config: FirebaseConfig): AuthService {
  const auth = getAuth(initializeApp(config, APP_NAME));
  const provider = new GoogleAuthProvider();
  // Always ask which account, so a shared device never signs in as the last person by itself.
  provider.setCustomParameters({ prompt: "select_account" });
  return createAuthService({
    watch: (listener) =>
      onAuthStateChanged(auth, (user) => listener(user ? sessionUser(user) : null)),
    signInWithGoogle: async () => {
      await signInWithPopup(auth, provider);
    },
    signOut: () => signOut(auth),
  });
}
