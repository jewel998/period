import { describe, expect, it } from "vitest";

import { GRANT_CASES, READ_CASES } from "../../constants/access-cases.ts";
import {
  ACTORS,
  NEVER_SHAREABLE,
  PRE_TICKED,
  RECENT_SIGN_IN_SECONDS,
  ROLES,
  SCOPES,
  SCOPE_REQUIRES,
  SCOPE_TIERS,
  SHARE_ACTIONS,
  SHARE_STATUSES,
} from "../../constants/access.ts";
import {
  SHARE_TRANSITIONS,
  canViewerRead,
  checkGrant,
  dependantsOf,
  describePolicy,
  grantState,
  isFinalShareStatus,
  isRecentSignIn,
  isScope,
  needsRecentSignIn,
  nextShareStatus,
  preTicked,
  scopesAfterTurningOff,
} from "./access-policy.ts";

describe("the shared cases", () => {
  it.each(READ_CASES)("read: $name", ({ request, allowed }) => {
    expect(canViewerRead(request)).toBe(allowed);
  });

  it.each(GRANT_CASES)("grant: $name", ({ request, problem }) => {
    expect(checkGrant(request)).toBe(problem);
  });

  it("names every case once, so the rules checklist can refer to them", () => {
    const names = [...READ_CASES, ...GRANT_CASES].map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("the scope catalogue", () => {
  it("gives every scope a tier and a list of what it needs, and needs only real scopes", () => {
    for (const scope of SCOPES) {
      expect([1, 2, 3]).toContain(SCOPE_TIERS[scope]);
      for (const needed of SCOPE_REQUIRES[scope] as readonly string[]) {
        expect(isScope(needed)).toBe(true);
        expect(needed).not.toBe(scope);
      }
    }
  });

  it("has no scope that depends on a scope that depends on it", () => {
    for (const scope of SCOPES) expect(dependantsOf(scope)).not.toContain(scope);
  });

  it("never offers fertility as a pre-ticked box, to any role", () => {
    for (const role of ROLES) expect(preTicked(role)).not.toContain("fertility-window");
    expect(PRE_TICKED.partner).toEqual(PRE_TICKED.guardian);
  });

  it("has no scope for anything on the never-shareable list", () => {
    for (const name of NEVER_SHAREABLE) expect(isScope(name)).toBe(false);
  });
});

describe("turning a scope off", () => {
  it("takes its dependants with it, in the same step", () => {
    const on = ["support-signal", "period-window", "phase", "fertility-window"] as const;
    expect(scopesAfterTurningOff(on, "period-window")).toEqual(["support-signal"]);
  });

  it("leaves the others alone when nothing depends on it", () => {
    expect(scopesAfterTurningOff(["support-signal", "phase", "period-window"], "phase")).toEqual([
      "support-signal",
      "period-window",
    ]);
  });
});

describe("a grant's state", () => {
  it("is off with no grant, on without an end date, on before it and expired from it", () => {
    expect(grantState(null, 1000)).toBe("off");
    expect(grantState({ scope: "support-signal", expiresAtMs: null }, 1000)).toBe("on");
    expect(grantState({ scope: "support-signal", expiresAtMs: 1001 }, 1000)).toBe("on");
    expect(grantState({ scope: "support-signal", expiresAtMs: 1000 }, 1000)).toBe("expired");
  });
});

describe("recent sign-in", () => {
  const now = 1_800_000_000_000;
  it("counts for five minutes, to the second", () => {
    expect(isRecentSignIn(now - RECENT_SIGN_IN_SECONDS * 1000, now)).toBe(true);
    expect(isRecentSignIn(now - RECENT_SIGN_IN_SECONDS * 1000 - 1, now)).toBe(false);
  });

  it("is not recent when unknown or from the future (a skewed clock)", () => {
    expect(isRecentSignIn(null, now)).toBe(false);
    expect(isRecentSignIn(now + 1, now)).toBe(false);
  });

  it("is needed for deleting the account, and never for turning on a scope, her fertile days included", () => {
    expect(needsRecentSignIn({ kind: "delete-account" })).toBe(true);
    expect(
      checkGrant({
        isOwner: true,
        scope: "fertility-window",
        shareStatus: "active",
        granted: [{ scope: "period-window", expiresAtMs: null }],
        nowMs: 1_800_000_000_000,
      }),
    ).toBeNull();
  });
});

describe("the share lifecycle", () => {
  it("allows exactly the moves in the table, and refuses every other combination", () => {
    for (const from of SHARE_STATUSES) {
      for (const action of SHARE_ACTIONS) {
        for (const actor of ACTORS) {
          const listed = SHARE_TRANSITIONS.find(
            (t) => t.from === from && t.action === action && t.actor === actor,
          );
          expect(nextShareStatus(from, action, actor), `${from} ${action} ${actor}`).toBe(
            listed?.to ?? null,
          );
        }
      }
    }
  });

  it("lets nothing leave a final state", () => {
    for (const transition of SHARE_TRANSITIONS) {
      expect(isFinalShareStatus(transition.from)).toBe(false);
    }
    expect(isFinalShareStatus("revoked")).toBe(true);
    expect(isFinalShareStatus("left")).toBe(true);
    expect(isFinalShareStatus("paused")).toBe(false);
  });

  it("keeps the two sides apart: only the viewer accepts and leaves, only the owner pauses and stops", () => {
    expect(nextShareStatus("pending", "accept", "owner")).toBeNull();
    expect(nextShareStatus("active", "leave", "owner")).toBeNull();
    expect(nextShareStatus("active", "pause", "viewer")).toBeNull();
    expect(nextShareStatus("active", "stop", "viewer")).toBeNull();
  });
});

describe("the policy as data", () => {
  it("lists every scope once with its tier and what it needs", () => {
    const policy = describePolicy();
    expect(policy.scopes.map((s) => s.scope)).toEqual([...SCOPES]);
    expect(policy.scopes.find((s) => s.scope === "fertility-window")).toMatchObject({
      tier: 3,
      requires: ["period-window"],
      preTicked: { partner: false, guardian: false },
    });
    expect(policy.recentSignInSeconds).toBe(RECENT_SIGN_IN_SECONDS);
  });
});
