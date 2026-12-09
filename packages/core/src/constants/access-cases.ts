import type { GrantProblem, GrantRecord, GrantRequest, ReadRequest } from "../types/access.ts";

/**
 * The cases the access policy and the Firestore security rules must both agree on. The rules are
 * separate code, so the same cases are replayed against them (by hand in `docs/RULES-CHECKLIST.md` until
 * an emulator is available). When a rule changes, a case is added here first.
 */

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;

const on = (scope: GrantRecord["scope"], expiresAtMs: number | null = null): GrantRecord => ({
  scope,
  expiresAtMs,
});

const viewer = (patch: Partial<ReadRequest>): ReadRequest => ({
  signedIn: true,
  viewerIsMe: true,
  status: "active",
  target: "support-signal",
  grants: [],
  nowMs: NOW,
  ...patch,
});

const owner = (patch: Partial<GrantRequest>): GrantRequest => ({
  isOwner: true,
  scope: "support-signal",
  shareStatus: "active",
  granted: [],
  signedInAtMs: null,
  nowMs: NOW,
  ...patch,
});

export const READ_CASES: readonly { name: string; request: ReadRequest; allowed: boolean }[] = [
  {
    name: "an active viewer reads a scope that is on",
    request: viewer({ grants: [on("support-signal")] }),
    allowed: true,
  },
  { name: "no grant means no read", request: viewer({ grants: [] }), allowed: false },
  {
    name: "not signed in is denied",
    request: viewer({ signedIn: false, grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a signed-in stranger, not the named viewer, is denied",
    request: viewer({ viewerIsMe: false, grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a pending share reads nothing",
    request: viewer({ status: "pending", grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a paused share reads nothing, grants are kept",
    request: viewer({ status: "paused", grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a revoked share reads nothing",
    request: viewer({ status: "revoked", grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a viewer who left reads nothing",
    request: viewer({ status: "left", grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "a grant past its end date stops reads with no write",
    request: viewer({ grants: [on("support-signal", NOW - 1)] }),
    allowed: false,
  },
  {
    name: "a grant that ends later still reads",
    request: viewer({ grants: [on("support-signal", NOW + HOUR)] }),
    allowed: true,
  },
  {
    name: "the identity needs no grant while the share is active",
    request: viewer({ target: "identity" }),
    allowed: true,
  },
  {
    name: "the identity is not readable on a paused share",
    request: viewer({ target: "identity", status: "paused" }),
    allowed: false,
  },
  {
    name: "phase needs period-window on as well",
    request: viewer({ target: "phase", grants: [on("phase")] }),
    allowed: false,
  },
  {
    name: "phase with period-window on is readable",
    request: viewer({ target: "phase", grants: [on("phase"), on("period-window")] }),
    allowed: true,
  },
  {
    name: "phase stops when period-window has expired",
    request: viewer({ target: "phase", grants: [on("phase"), on("period-window", NOW - 1)] }),
    allowed: false,
  },
  {
    name: "fertility-window needs period-window",
    request: viewer({ target: "fertility-window", grants: [on("fertility-window")] }),
    allowed: false,
  },
  {
    name: "fertility-window with period-window is readable",
    request: viewer({
      target: "fertility-window",
      grants: [on("fertility-window"), on("period-window")],
    }),
    allowed: true,
  },
  {
    name: "a name that is not a scope is denied, even if named",
    request: viewer({ target: "mood", grants: [on("support-signal")] }),
    allowed: false,
  },
  {
    name: "the birthday is never readable",
    request: viewer({ target: "birthday", grants: [on("support-signal")] }),
    allowed: false,
  },
];

export const GRANT_CASES: readonly {
  name: string;
  request: GrantRequest;
  problem: GrantProblem | null;
}[] = [
  {
    name: "the owner turns on a low scope",
    request: owner({ scope: "support-signal" }),
    problem: null,
  },
  { name: "a viewer cannot grant", request: owner({ isOwner: false }), problem: "not-owner" },
  {
    name: "nothing can be granted on a revoked share",
    request: owner({ shareStatus: "revoked" }),
    problem: "share-ended",
  },
  {
    name: "nothing can be granted after the viewer left",
    request: owner({ shareStatus: "left" }),
    problem: "share-ended",
  },
  {
    name: "a pending share can still have grants edited",
    request: owner({ shareStatus: "pending" }),
    problem: null,
  },
  {
    name: "a scope that is not in the catalogue is refused",
    request: owner({ scope: "mood" }),
    problem: "unknown-scope",
  },
  {
    name: "phase needs period-window first",
    request: owner({ scope: "phase" }),
    problem: "missing-dependency",
  },
  {
    name: "phase with period-window on is fine",
    request: owner({ scope: "phase", granted: [on("period-window")] }),
    problem: null,
  },
  {
    name: "phase is refused when period-window has expired",
    request: owner({ scope: "phase", granted: [on("period-window", NOW - 1)] }),
    problem: "missing-dependency",
  },
  {
    name: "fertility-window needs a recent sign-in",
    request: owner({
      scope: "fertility-window",
      granted: [on("period-window")],
      signedInAtMs: NOW - 10 * 60_000,
    }),
    problem: "needs-recent-sign-in",
  },
  {
    name: "fertility-window with an unknown sign-in time is refused",
    request: owner({
      scope: "fertility-window",
      granted: [on("period-window")],
      signedInAtMs: null,
    }),
    problem: "needs-recent-sign-in",
  },
  {
    name: "fertility-window is allowed after a recent sign-in and period-window",
    request: owner({
      scope: "fertility-window",
      granted: [on("period-window")],
      signedInAtMs: NOW - 60_000,
    }),
    problem: null,
  },
  {
    name: "the step-up comes before the dependency check",
    request: owner({ scope: "fertility-window", granted: [], signedInAtMs: null }),
    problem: "needs-recent-sign-in",
  },
  {
    name: "fertility-window with a recent sign-in still needs period-window",
    request: owner({ scope: "fertility-window", granted: [], signedInAtMs: NOW - 1000 }),
    problem: "missing-dependency",
  },
];
