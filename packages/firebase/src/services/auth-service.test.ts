import { describe, expect, it, vi } from "vitest";

import type { AuthPorts, SessionUser } from "../types/auth.ts";
import { createAuthService, failureOf } from "./auth-service.ts";

const person: SessionUser = { uid: "u1", email: "asha@example.com", emailVerified: true };

function ports(overrides: Partial<AuthPorts> = {}): AuthPorts {
  return {
    watch: () => () => {},
    signInWithGoogle: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    ...overrides,
  };
}

describe("failureOf", () => {
  it("names each way a sign-in commonly fails", () => {
    expect(failureOf({ code: "auth/popup-blocked" })).toBe("popup-blocked");
    expect(failureOf({ code: "auth/popup-closed-by-user" })).toBe("popup-closed");
    expect(failureOf({ code: "auth/cancelled-popup-request" })).toBe("popup-closed");
    expect(failureOf({ code: "auth/network-request-failed" })).toBe("offline");
    for (const code of [
      "auth/unauthorized-domain",
      "auth/operation-not-allowed",
      "auth/invalid-api-key",
    ]) {
      expect(failureOf({ code })).toBe("unavailable");
    }
  });

  it("calls anything it does not know unknown, and never throws on odd values", () => {
    for (const odd of [
      { code: "auth/something-new" },
      { code: 5 },
      new Error("x"),
      "text",
      null,
      undefined,
    ]) {
      expect(failureOf(odd)).toBe("unknown");
    }
  });
});

describe("the auth service", () => {
  it("reports a successful sign-in", async () => {
    const signInWithGoogle = vi.fn<() => Promise<void>>(() => Promise.resolve());
    const service = createAuthService(ports({ signInWithGoogle }));
    await expect(service.signIn()).resolves.toEqual({ ok: true });
    expect(signInWithGoogle).toHaveBeenCalledTimes(1);
  });

  it("turns a failed sign-in into a result and never throws", async () => {
    const service = createAuthService(
      ports({ signInWithGoogle: () => Promise.reject({ code: "auth/popup-blocked" }) }),
    );
    await expect(service.signIn()).resolves.toEqual({ ok: false, reason: "popup-blocked" });
  });

  it("passes the signed-in person to a listener, and stops when told to", () => {
    const listeners: ((user: SessionUser | null) => void)[] = [];
    const stop = vi.fn<() => void>();
    const service = createAuthService(
      ports({
        watch: (listener) => {
          listeners.push(listener);
          return stop;
        },
      }),
    );
    const seen: (SessionUser | null)[] = [];
    const unsubscribe = service.observe((user) => seen.push(user));
    for (const listener of listeners) {
      listener(person);
      listener(null);
    }
    expect(seen).toEqual([person, null]);
    unsubscribe();
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it("lets a failed sign-out be seen, so she is never told she is out when she is not", async () => {
    const service = createAuthService(
      ports({ signOut: () => Promise.reject(new Error("offline")) }),
    );
    await expect(service.signOut()).rejects.toThrow("offline");
  });
});
