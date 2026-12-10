import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "./session-store.ts";

const initial = useSessionStore.getState();
const person = { uid: "u1", email: "asha@example.com", emailVerified: true };

describe("the session store", () => {
  beforeEach(() => useSessionStore.setState(initial, true));

  it("starts unknown, until the SDK says who is signed in", () => {
    const state = useSessionStore.getState();
    expect([state.availability, state.status, state.user]).toEqual(["checking", "unknown", null]);
  });

  it("is signed out and not set up when there is no Firebase project", () => {
    useSessionStore.getState().notSetUp();
    const state = useSessionStore.getState();
    expect([state.availability, state.status]).toEqual(["not-set-up", "signed-out"]);
  });

  it("goes signing-in, then signed-in with only the id and the address", () => {
    const store = useSessionStore.getState();
    store.ready();
    store.signInStarted();
    expect(useSessionStore.getState().status).toBe("signing-in");
    store.userChanged(person);
    const state = useSessionStore.getState();
    expect(state.status).toBe("signed-in");
    expect(state.user).toEqual({ uid: "u1", email: "asha@example.com" });
  });

  it("keeps the reason a sign-in failed, and clears it when the next one starts", () => {
    const store = useSessionStore.getState();
    store.signInStarted();
    store.signInFailed("popup-blocked");
    expect(useSessionStore.getState()).toMatchObject({
      status: "signed-out",
      failure: "popup-blocked",
    });
    store.signInStarted();
    expect(useSessionStore.getState().failure).toBeNull();
  });

  it("forgets the person when she signs out", () => {
    const store = useSessionStore.getState();
    store.userChanged(person);
    store.userChanged(null);
    expect(useSessionStore.getState()).toMatchObject({ status: "signed-out", user: null });
  });
});

describe("when she last signed in", () => {
  beforeEach(() => useSessionStore.setState(initial, true));

  it("is unknown for someone the SDK signed in again from the last visit", () => {
    useSessionStore.getState().userChanged(person);
    expect(useSessionStore.getState().signedInAtMs).toBeNull();
  });

  it("is set by a sign-in she just did", () => {
    useSessionStore.getState().signInStarted();
    useSessionStore.getState().userChanged(person);
    expect(useSessionStore.getState().signedInAtMs).not.toBeNull();
  });

  it("is set by confirming it is her, which the SDK says nothing about for the same person", () => {
    useSessionStore.getState().userChanged(person);
    expect(useSessionStore.getState().signedInAtMs).toBeNull();
    const before = Date.now();
    useSessionStore.getState().confirmedNow();
    expect(useSessionStore.getState().signedInAtMs).toBeGreaterThanOrEqual(before);
    expect(useSessionStore.getState().status).toBe("signed-in");
  });

  it("is forgotten when she signs out", () => {
    useSessionStore.getState().userChanged(person);
    useSessionStore.getState().confirmedNow();
    useSessionStore.getState().userChanged(null);
    expect(useSessionStore.getState().signedInAtMs).toBeNull();
  });
});
