import type { ACTORS, ROLES, SCOPES, SHARE_ACTIONS, SHARE_STATUSES } from "../constants/access.ts";

export type Scope = (typeof SCOPES)[number];
export type Role = (typeof ROLES)[number];
export type ShareStatus = (typeof SHARE_STATUSES)[number];
export type ShareAction = (typeof SHARE_ACTIONS)[number];
export type Actor = (typeof ACTORS)[number];

/** One scope the owner has turned on. A grant with no end date lasts until she turns it off. */
export interface GrantRecord {
  scope: Scope;
  /** When reads stop, in milliseconds, or `null` for no end date. */
  expiresAtMs: number | null;
}

/** Whether a scope is on, off, or was on and has run out. */
export type GrantState = "off" | "on" | "expired";

/** Why the owner's app refuses to turn a scope on. */
export type GrantProblem =
  | "not-owner"
  | "share-ended"
  | "unknown-scope"
  | "needs-recent-sign-in"
  | "missing-dependency";

/** What a viewer asks to read: a scope's view, or the name and avatar every active viewer may see. */
export type ReadTarget = Scope | "identity";

export interface ReadRequest {
  signedIn: boolean;
  /** The share names this signed-in person as its viewer. */
  viewerIsMe: boolean;
  status: ShareStatus;
  target: string;
  grants: readonly GrantRecord[];
  nowMs: number;
}

export interface GrantRequest {
  isOwner: boolean;
  scope: string;
  shareStatus: ShareStatus;
  granted: readonly GrantRecord[];
  /** When the owner last signed in, in milliseconds, or `null` if unknown. */
  signedInAtMs: number | null;
  nowMs: number;
}

/** Something that needs a recent sign-in: turning on a high-sensitivity scope, or deleting the account. */
export type SensitiveAction = { kind: "grant"; scope: Scope } | { kind: "delete-account" };
