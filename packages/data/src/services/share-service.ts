import { INVITE_VALID_DAYS, MAX_SHARES_PER_OWNER, SCOPES } from "@period/core/constants/access";
import type { Role, Scope, ShareStatus } from "@period/core/types/access";
import {
  checkGrant,
  nextShareStatus,
  scopesAfterTurningOff,
} from "@period/core/utils/access/access-policy";
import { isPlausibleEmail, normalizeEmail } from "@period/core/utils/profile/email";
import type { DocData, DocStore, DocWrite } from "@period/firebase/types/doc-store";
import {
  auditPath,
  grantPath,
  grantsPath,
  invitePath,
  SHARES,
  sharePath,
  viewPath,
} from "@period/firebase/utils/share-docs";

/** One share as the app reads it. */
export interface ShareRecord {
  id: string;
  ownerUid: string;
  viewerUid: string | null;
  role: Role;
  status: ShareStatus;
  inviteeEmail: string;
  label: string;
}

export type ShareProblem =
  | "bad-email"
  | "too-many-shares"
  | "needs-recent-sign-in"
  | "missing-dependency"
  | "not-allowed"
  | "invite-not-found"
  | "invite-not-for-you"
  | "invite-used"
  | "invite-expired"
  | "refused"
  | "offline";

export type ShareResult<T> = ({ ok: true } & T) | { ok: false; reason: ShareProblem };

export interface ShareServicePorts {
  store: DocStore;
  uid: string;
  /** The Google account's address, as the sign-in token has it. */
  email: string | null;
  /** When she last signed in, in milliseconds, for the step-up some scopes need. */
  signedInAtMs: () => number | null;
  /** A new random id of this many bytes, written as letters and digits. */
  randomId: (bytes: number) => string;
  now: () => number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function toRecord(id: string, data: DocData): ShareRecord | null {
  const { ownerUid, viewerUid, role, status, inviteeEmail, label } = data;
  if (typeof ownerUid !== "string" || typeof inviteeEmail !== "string") return null;
  if (role !== "partner" && role !== "guardian") return null;
  if (
    status !== "pending" &&
    status !== "active" &&
    status !== "paused" &&
    status !== "revoked" &&
    status !== "left"
  ) {
    return null;
  }
  return {
    id,
    ownerUid,
    viewerUid: typeof viewerUid === "string" ? viewerUid : null,
    role,
    status,
    inviteeEmail,
    label: typeof label === "string" ? label : "",
  };
}

/**
 * The server said the rules do not let her read it. For an invite that means the link is for another Google account, or
 * there is no such invite: the rules cannot tell the two apart, and that is on purpose, so a stranger learns nothing.
 */
const isDenied = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "permission-denied";

/** Reads an invite by its token. A refused read is "not for you", and any other failure is left to the caller. */
async function readInvite(store: DocStore, token: string): Promise<DocData | null | "denied"> {
  try {
    return await store.read(invitePath(token), "server");
  } catch (error) {
    if (isDenied(error)) return "denied";
    throw error;
  }
}

/**
 * Turns a failed call into a problem the screen can say in words. A call the server refused is not the same as no
 * network, and saying "check your connection" for it sends her looking in the wrong place.
 */
async function attempt<R extends { ok: boolean }>(
  run: () => Promise<R>,
): Promise<R | { ok: false; reason: "offline" | "refused" }> {
  try {
    return await run();
  } catch (error) {
    return { ok: false, reason: isDenied(error) ? "refused" : "offline" };
  }
}

/**
 * Everything the app does about sharing, for the owner and for the person she shares with. The rules of who may do what
 * are the access policy in `core`, checked here before anything is written, and the security rules say the same
 * thing again on the server. Creating a share is two batches (the share, its grants and its first audit entry, then the
 * invite last), and accepting is one, so a viewer can never act before the grants exist.
 */
export function createShareService(ports: ShareServicePorts) {
  const { store, uid } = ports;

  const audit = (
    shareId: string,
    actor: "owner" | "viewer",
    type: string,
    scope?: Scope,
  ): DocWrite => ({
    path: auditPath(shareId, ports.randomId(8)),
    data: { at: ports.now(), actor, uid, type, ...(scope ? { scope } : {}) },
  });

  async function sharesWhere(field: "ownerUid" | "viewerUid"): Promise<ShareRecord[]> {
    const found = await store.query(SHARES, field, uid);
    return found.flatMap((f) => {
      const record = toRecord(f.id, f.data);
      return record ? [record] : [];
    });
  }

  /** The scopes that are on for a share, from its grant documents. */
  async function grantedScopes(shareId: string): Promise<Scope[]> {
    const found = await store.query(grantsPath(shareId), "grantedBy", uid);
    const now = ports.now();
    return found.flatMap((f) => {
      const scope = SCOPES.find((s) => s === f.id);
      const expires = f.data.expiresAt;
      const live = typeof expires !== "number" || expires > now;
      return scope && live ? [scope] : [];
    });
  }

  /** Checks each scope in turn, so one that needs another is only allowed when the other comes first. */
  function checkScopes(scopes: readonly Scope[], status: ShareStatus, already: readonly Scope[]) {
    const granted = already.map((scope) => ({ scope, expiresAtMs: null }));
    const ordered = SCOPES.filter((s) => scopes.includes(s));
    for (const scope of ordered) {
      const problem = checkGrant({
        isOwner: true,
        scope,
        shareStatus: status,
        granted,
        signedInAtMs: ports.signedInAtMs(),
        nowMs: ports.now(),
      });
      if (problem === "needs-recent-sign-in") return "needs-recent-sign-in" as const;
      if (problem)
        return problem === "missing-dependency"
          ? ("missing-dependency" as const)
          : ("not-allowed" as const);
      granted.push({ scope, expiresAtMs: null });
    }
    return null;
  }

  const grantWrite = (shareId: string, scope: Scope): DocWrite => ({
    path: grantPath(shareId, scope),
    data: {
      scope,
      grantedAt: ports.now(),
      grantedBy: uid,
      expiresAt: null,
      stepUpAt: ports.signedInAtMs(),
    },
  });

  return {
    /** Shares she has made, newest information first as the server gives them. */
    listMine: () => sharesWhere("ownerUid"),

    /** Shares other people have made with her. */
    listWithMe: () => sharesWhere("viewerUid"),

    grantedScopes,

    /**
     * Starts a share with one person: the share, the scopes she ticked, and an invite link's token. Nothing is sent
     * anywhere. The token goes into a link she hands over herself.
     */
    create: (
      input: {
        email: string;
        role: Role;
        scopes: readonly Scope[];
        label: string;
      },
      /** How many shares she has open, when the screen already knows, so it need not be read again. */
      openShares?: number,
    ): Promise<ShareResult<{ shareId: string; token: string }>> =>
      attempt(async () => {
        const email = normalizeEmail(input.email);
        if (!isPlausibleEmail(email)) return { ok: false, reason: "bad-email" };
        const open =
          openShares ??
          (await sharesWhere("ownerUid")).filter(
            (s) => s.status === "pending" || s.status === "active" || s.status === "paused",
          ).length;
        if (open >= MAX_SHARES_PER_OWNER) return { ok: false, reason: "too-many-shares" };
        const problem = checkScopes(input.scopes, "pending", []);
        if (problem) return { ok: false, reason: problem };

        const shareId = ports.randomId(16);
        const token = ports.randomId(16);
        // One batch: it all lands together or not at all, so nobody can use the invite before the grants it offers
        // exist. The rules look at the batch as it will be (`getAfter`, `existsAfter`), so each part sees the others.
        await store.commit([
          {
            path: sharePath(shareId),
            data: {
              v: 1,
              ownerUid: uid,
              viewerUid: null,
              role: input.role,
              status: "pending",
              inviteId: token,
              inviteeEmail: email,
              label: input.label.trim().slice(0, 40),
            },
          },
          ...SCOPES.filter((s) => input.scopes.includes(s)).map((s) => grantWrite(shareId, s)),
          audit(shareId, "owner", "share-created"),
          {
            path: invitePath(token),
            data: {
              v: 1,
              ownerUid: uid,
              shareId,
              role: input.role,
              inviteeEmail: email,
              scopes: SCOPES.filter((s) => input.scopes.includes(s)),
              expiresAt: ports.now() + INVITE_VALID_DAYS * DAY_MS,
              used: false,
            },
          },
        ]);
        return { ok: true, shareId, token };
      }),

    /** Sets exactly which scopes are on for a share. A scope that goes off takes its dependants and its view with it. */
    setScopes: (
      share: ShareRecord,
      wanted: readonly Scope[],
      /** The scopes the screen already shows as on, so they need not be read again. */
      shown?: readonly Scope[],
    ): Promise<ShareResult<{ scopes: Scope[] }>> =>
      attempt(async () => {
        if (share.ownerUid !== uid) return { ok: false, reason: "not-allowed" };
        const current = shown ?? (await grantedScopes(share.id));
        // Turning a scope off also turns off what needs it.
        let keep: Scope[] = SCOPES.filter((s) => wanted.includes(s));
        for (const scope of current.filter((s) => !wanted.includes(s))) {
          keep = scopesAfterTurningOff(keep, scope);
        }
        const adding = keep.filter((s) => !current.includes(s));
        const problem = checkScopes(
          adding,
          share.status,
          current.filter((s) => keep.includes(s)),
        );
        if (problem) return { ok: false, reason: problem };
        const removing = current.filter((s) => !keep.includes(s));
        const writes: DocWrite[] = [
          ...adding.map((s) => grantWrite(share.id, s)),
          ...removing.flatMap((s): DocWrite[] => [
            { path: grantPath(share.id, s), data: {}, delete: true },
            { path: viewPath(share.id, s), data: {}, delete: true },
          ]),
          ...adding.map((s) => audit(share.id, "owner", "scope-on", s)),
          ...removing.map((s) => audit(share.id, "owner", "scope-off", s)),
        ];
        if (writes.length > 0) await store.commit(writes);
        return { ok: true, scopes: keep };
      }),

    /** Pause, resume or stop a share. Only the moves the policy lists are allowed. */
    setStatus: (
      share: ShareRecord,
      action: "pause" | "resume" | "stop" | "cancel",
    ): Promise<ShareResult<{ status: ShareStatus }>> =>
      attempt(async () => {
        const next = share.ownerUid === uid ? nextShareStatus(share.status, action, "owner") : null;
        if (!next) return { ok: false, reason: "not-allowed" };
        await store.commit([
          { path: sharePath(share.id), data: { status: next } },
          audit(share.id, "owner", action),
        ]);
        return { ok: true, status: next };
      }),

    /** Reads an invite she was given a link to, so the screen can say what is on offer before she accepts. */
    lookUpInvite: (
      token: string,
    ): Promise<ShareResult<{ role: Role; scopes: Scope[]; shareId: string; ownerUid: string }>> =>
      attempt(async () => {
        const invite = await readInvite(store, token);
        if (invite === "denied") return { ok: false, reason: "invite-not-for-you" };
        if (!invite) return { ok: false, reason: "invite-not-found" };
        const problem = inviteProblem(invite, ports.email, ports.now());
        if (problem) return { ok: false, reason: problem };
        const role = invite.role === "guardian" ? "guardian" : "partner";
        const scopes = Array.isArray(invite.scopes)
          ? SCOPES.filter((s) => (invite.scopes as readonly unknown[]).includes(s))
          : [];
        return {
          ok: true,
          role,
          scopes,
          shareId: String(invite.shareId),
          ownerUid: String(invite.ownerUid),
        };
      }),

    /** Accepting is one batch: she becomes the share's viewer, the invite is used up, and it is written down. */
    accept: (token: string): Promise<ShareResult<{ shareId: string; ownerUid: string }>> =>
      attempt(async () => {
        const invite = await readInvite(store, token);
        if (invite === "denied") return { ok: false, reason: "invite-not-for-you" };
        if (!invite) return { ok: false, reason: "invite-not-found" };
        const problem = inviteProblem(invite, ports.email, ports.now());
        if (problem) return { ok: false, reason: problem };
        const shareId = String(invite.shareId);
        await store.commit([
          { path: sharePath(shareId), data: { viewerUid: uid, status: "active" } },
          { path: invitePath(token), data: { used: true } },
          audit(shareId, "viewer", "accepted"),
        ]);
        return { ok: true, shareId, ownerUid: String(invite.ownerUid) };
      }),

    /** She stops being someone's viewer. */
    leave: (share: ShareRecord): Promise<ShareResult<{ status: ShareStatus }>> =>
      attempt(async () => {
        const next =
          share.viewerUid === uid ? nextShareStatus(share.status, "leave", "viewer") : null;
        if (!next) return { ok: false, reason: "not-allowed" };
        await store.commit([
          { path: sharePath(share.id), data: { status: next } },
          audit(share.id, "viewer", "left"),
        ]);
        return { ok: true, status: next };
      }),

    /** What she may read of one share: the name and avatar, and each view she has been given. */
    readShared: (shareId: string): Promise<ShareResult<{ views: Record<string, DocData> }>> =>
      attempt(async () => {
        // Every view is read at once, so the wait is one round trip and not one per view.
        const found = await Promise.all(
          ["identity", ...SCOPES].map(async (scope) => {
            try {
              return [scope, await store.read(viewPath(shareId, scope), "server")] as const;
            } catch {
              // A view she has not been given is refused by the rules, and that is not an error here.
              return [scope, null] as const;
            }
          }),
        );
        const views: Record<string, DocData> = {};
        for (const [scope, data] of found) if (data) views[scope] = data;
        return { ok: true, views };
      }),

    /**
     * Writes a view, only for a scope that is on. Callers pass the finished view from `core`, and the rules refuse any
     * field that is not on the list for its scope.
     */
    publish: async (shareId: string, scope: string, view: DocData): Promise<boolean> => {
      try {
        await store.commit([{ path: viewPath(shareId, scope), data: view }]);
        return true;
      } catch {
        return false;
      }
    },

    /** Takes a view down again, for example when she undoes a support signal. */
    withdraw: async (shareId: string, scope: string): Promise<boolean> => {
      try {
        await store.commit([{ path: viewPath(shareId, scope), data: {}, delete: true }]);
        return true;
      } catch {
        return false;
      }
    },
  };
}

function inviteProblem(invite: DocData, email: string | null, nowMs: number): ShareProblem | null {
  if (invite.used === true) return "invite-used";
  const expires = invite.expiresAt;
  if (typeof expires === "number" && expires <= nowMs) return "invite-expired";
  const invited = typeof invite.inviteeEmail === "string" ? invite.inviteeEmail : "";
  if (!email || normalizeEmail(email) !== invited) return "invite-not-for-you";
  return null;
}
