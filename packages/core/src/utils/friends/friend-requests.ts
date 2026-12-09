import { MAX_FRIENDS, MAX_PENDING_FRIEND_REQUESTS } from "../../constants/friends.ts";
import { isPlausibleEmail, normalizeEmail, sameEmail } from "../profile/email.ts";

/** A pending request is dropped after this many days, so one sent to an address with no account does not sit for ever. */
export const FRIEND_REQUEST_VALID_DAYS = 30;

export type FriendRequestProblem =
  | "bad-email"
  | "own-email"
  | "too-many-friends"
  | "too-many-pending"
  | "already-asked";

export interface FriendRequestCheck {
  /** What she typed. */
  toEmail: string;
  /** Her own Google address, so she cannot ask herself. */
  ownEmail: string | null;
  friendCount: number;
  /** The addresses she has an unanswered request to. */
  pendingTo: readonly string[];
}

/** Why a request cannot be sent, or `null` when it can. The limits are the app's, because a rule cannot count. */
export function friendRequestProblem(input: FriendRequestCheck): FriendRequestProblem | null {
  if (!isPlausibleEmail(input.toEmail)) return "bad-email";
  if (input.ownEmail && sameEmail(input.toEmail, input.ownEmail)) return "own-email";
  if (input.friendCount >= MAX_FRIENDS) return "too-many-friends";
  if (input.pendingTo.length >= MAX_PENDING_FRIEND_REQUESTS) return "too-many-pending";
  const to = normalizeEmail(input.toEmail);
  if (input.pendingTo.some((email) => normalizeEmail(email) === to)) return "already-asked";
  return null;
}

/** Whether a request made at `createdAtMs` has run out. */
export function friendRequestExpired(createdAtMs: number, nowMs: number): boolean {
  return nowMs - createdAtMs > FRIEND_REQUEST_VALID_DAYS * 24 * 60 * 60 * 1000;
}
