import {
  NEVER_SHAREABLE,
  PRE_TICKED,
  RECENT_SIGN_IN_SECONDS,
  SCOPE_REQUIRES,
  SCOPE_TIERS,
  SCOPES,
  SHARE_ACTIONS,
  SHARE_STATUSES,
  ACTORS,
} from "../../constants/access.ts";
import type {
  Actor,
  GrantProblem,
  GrantRecord,
  GrantRequest,
  GrantState,
  ReadRequest,
  Role,
  Scope,
  SensitiveAction,
  ShareAction,
  ShareStatus,
} from "../../types/access.ts";

/**
 * The access policy: one table of scopes, dependencies and share states that the interface and the
 * shared-view builder both use. The security rules are separate code and are checked against the same
 * cases (`constants/access-cases.ts`), so the two cannot drift. Everything here denies by default and
 * takes the time as an argument, so it is pure.
 */

export function isScope(value: string): value is Scope {
  return (SCOPES as readonly string[]).includes(value);
}

/** The scopes that must be on before `scope` can be. */
export function requiredScopes(scope: Scope): readonly Scope[] {
  return SCOPE_REQUIRES[scope];
}

/** Every scope that depends on `scope`, directly or not. */
export function dependantsOf(scope: Scope): Scope[] {
  const found = new Set<Scope>();
  const queue: Scope[] = [scope];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    for (const candidate of SCOPES) {
      if (!found.has(candidate) && (SCOPE_REQUIRES[candidate] as readonly Scope[]).includes(next)) {
        found.add(candidate);
        queue.push(candidate);
      }
    }
  }
  return [...found];
}

/** The boxes that start ticked for a role. Nothing is granted until the owner confirms. */
export function preTicked(role: Role): readonly Scope[] {
  return PRE_TICKED[role];
}

/** On, off, or on once and now past its end date (reads have stopped, and the owner is told). */
export function grantState(record: GrantRecord | null | undefined, nowMs: number): GrantState {
  if (!record) return "off";
  return record.expiresAtMs !== null && record.expiresAtMs <= nowMs ? "expired" : "on";
}

function isOn(scope: Scope, grants: readonly GrantRecord[], nowMs: number): boolean {
  return (
    grantState(
      grants.find((g) => g.scope === scope),
      nowMs,
    ) === "on"
  );
}

/** Whether a sign-in at `authTimeMs` is recent enough. A time in the future (a skewed clock) is not. */
export function isRecentSignIn(authTimeMs: number | null, nowMs: number): boolean {
  if (authTimeMs === null) return false;
  const age = nowMs - authTimeMs;
  return age >= 0 && age <= RECENT_SIGN_IN_SECONDS * 1000;
}

/** Whether the owner must sign in again first. High-sensitivity scopes and deleting the account. */
export function needsRecentSignIn(action: SensitiveAction): boolean {
  return action.kind === "delete-account" || SCOPE_TIERS[action.scope] === 3;
}

/**
 * Why the owner's app refuses to turn a scope on, or `null` if it may. The order follows the grant
 * diagram: owner and catalogue, then the sign-in step-up, then dependencies.
 */
export function checkGrant(request: GrantRequest): GrantProblem | null {
  if (!request.isOwner) return "not-owner";
  if (request.shareStatus === "revoked" || request.shareStatus === "left") return "share-ended";
  if (!isScope(request.scope)) return "unknown-scope";
  const scope = request.scope;
  if (
    needsRecentSignIn({ kind: "grant", scope }) &&
    !isRecentSignIn(request.signedInAtMs, request.nowMs)
  ) {
    return "needs-recent-sign-in";
  }
  const missing = requiredScopes(scope).some((r) => !isOn(r, request.granted, request.nowMs));
  return missing ? "missing-dependency" : null;
}

/**
 * Whether a viewer may read a view. Denied unless every step passes: signed in, named by the share,
 * share active, then either the identity (no grant needed) or a grant that is on, with every scope it
 * needs also on. A grant past its end date stops reads without any write.
 */
export function canViewerRead(request: ReadRequest): boolean {
  if (!request.signedIn || !request.viewerIsMe) return false;
  if (request.status !== "active") return false;
  if (request.target === "identity") return true;
  if (!isScope(request.target)) return false;
  if (!isOn(request.target, request.grants, request.nowMs)) return false;
  return requiredScopes(request.target).every((r) => isOn(r, request.grants, request.nowMs));
}

/** The scopes left on after turning `scope` off: it and everything that depends on it go together. */
export function scopesAfterTurningOff(on: readonly Scope[], scope: Scope): Scope[] {
  const gone = new Set<Scope>([scope, ...dependantsOf(scope)]);
  return on.filter((s) => !gone.has(s));
}

/** Who may do what to a share, and where it leads. A move not listed here is not allowed. */
export const SHARE_TRANSITIONS: readonly {
  from: ShareStatus;
  action: ShareAction;
  actor: Actor;
  to: ShareStatus;
}[] = [
  { from: "pending", action: "accept", actor: "viewer", to: "active" },
  { from: "pending", action: "cancel", actor: "owner", to: "revoked" },
  { from: "pending", action: "expire-invite", actor: "system", to: "revoked" },
  { from: "active", action: "pause", actor: "owner", to: "paused" },
  { from: "paused", action: "resume", actor: "owner", to: "active" },
  { from: "active", action: "stop", actor: "owner", to: "revoked" },
  { from: "paused", action: "stop", actor: "owner", to: "revoked" },
  { from: "active", action: "leave", actor: "viewer", to: "left" },
];

/** The share's new status, or `null` if that actor may not do that from this status. */
export function nextShareStatus(
  status: ShareStatus,
  action: ShareAction,
  actor: Actor,
): ShareStatus | null {
  const found = SHARE_TRANSITIONS.find(
    (t) => t.from === status && t.action === action && t.actor === actor,
  );
  return found ? found.to : null;
}

/** Whether a share can be changed at all. `revoked` and `left` are final. */
export function isFinalShareStatus(status: ShareStatus): boolean {
  return status === "revoked" || status === "left";
}

/** The whole policy as data, for the permissions screen and for tests that compare it with other code. */
export function describePolicy() {
  return {
    scopes: SCOPES.map((scope) => ({
      scope,
      tier: SCOPE_TIERS[scope],
      requires: SCOPE_REQUIRES[scope],
      needsRecentSignIn: needsRecentSignIn({ kind: "grant", scope }),
      preTicked: {
        partner: (PRE_TICKED.partner as readonly Scope[]).includes(scope),
        guardian: (PRE_TICKED.guardian as readonly Scope[]).includes(scope),
      },
    })),
    statuses: SHARE_STATUSES,
    actions: SHARE_ACTIONS,
    actors: ACTORS,
    transitions: SHARE_TRANSITIONS,
    neverShareable: NEVER_SHAREABLE,
    recentSignInSeconds: RECENT_SIGN_IN_SECONDS,
  };
}
