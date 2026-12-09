import { describe, expect, it } from "vitest";

import { friendRequestExpired, friendRequestProblem } from "./friend-requests.ts";

const base = {
  toEmail: "Ben@Example.com",
  ownEmail: "asha@example.com",
  friendCount: 0,
  pendingTo: [],
};

describe("friendRequestProblem", () => {
  it("lets an ordinary request through", () => {
    expect(friendRequestProblem(base)).toBeNull();
  });

  it("refuses something that is not an address, and her own address in any case", () => {
    expect(friendRequestProblem({ ...base, toEmail: "ben" })).toBe("bad-email");
    expect(friendRequestProblem({ ...base, toEmail: " ASHA@example.com " })).toBe("own-email");
  });

  it("stops at 20 friends and 10 open requests, and at a second request to the same address", () => {
    expect(friendRequestProblem({ ...base, friendCount: 20 })).toBe("too-many-friends");
    const ten = Array.from({ length: 10 }, (_, i) => `p${i}@example.com`);
    expect(friendRequestProblem({ ...base, pendingTo: ten })).toBe("too-many-pending");
    expect(friendRequestProblem({ ...base, pendingTo: ["ben@example.com"] })).toBe("already-asked");
  });
});

describe("friendRequestExpired", () => {
  const day = 24 * 60 * 60 * 1000;
  it("runs out after 30 days", () => {
    expect(friendRequestExpired(0, 30 * day)).toBe(false);
    expect(friendRequestExpired(0, 30 * day + 1)).toBe(true);
  });
});
