/** What a person can be allowed to see of someone else's cycle. Each is one switch the owner turns on. */
export const SCOPES = [
  "plans",
  "supplies",
  "support-signal",
  "period-window",
  "phase",
  "fertility-window",
] as const;

/** The relationship, which only sets the wording and which boxes start ticked. */
export const ROLES = ["partner", "guardian"] as const;

/** How carefully a scope is gated: 1 low, 2 medium, 3 high. */
export const SCOPE_TIERS = {
  plans: 1,
  supplies: 1,
  "support-signal": 1,
  "period-window": 2,
  phase: 2,
  "fertility-window": 3,
} as const;

/** Scopes that only make sense with another one already on. */
export const SCOPE_REQUIRES = {
  plans: [],
  supplies: [],
  "support-signal": [],
  "period-window": [],
  phase: ["period-window"],
  "fertility-window": ["period-window"],
} as const;

/**
 * The boxes that start ticked for each role. Nothing is granted until the owner confirms, and the
 * fertility window is never ticked for anyone: it is the owner's explicit choice.
 */
export const PRE_TICKED = {
  partner: ["plans", "supplies", "support-signal", "period-window"],
  guardian: ["plans", "supplies", "support-signal", "period-window"],
} as const;

/** The states a share can be in. `revoked` and `left` are final. */
export const SHARE_STATUSES = ["pending", "active", "paused", "revoked", "left"] as const;

export const SHARE_ACTIONS = [
  "accept",
  "cancel",
  "pause",
  "resume",
  "stop",
  "leave",
  "expire-invite",
] as const;

export const ACTORS = ["owner", "viewer", "system"] as const;

/** A recent sign-in counts for this long. Needed for the highest-sensitivity scope and for deleting the account. */
export const RECENT_SIGN_IN_SECONDS = 300;

/** Shares per owner, and how long an invite lasts. Cost and privacy limits, not technical ones. */
export const MAX_SHARES_PER_OWNER = 5;
export const INVITE_VALID_DAYS = 7;

/** Things no partner or guardian can ever be given, and for which no scope exists. */
export const NEVER_SHAREABLE = [
  "flow",
  "symptoms",
  "mood",
  "temperature",
  "notes",
  "day-history",
  "theme",
  "mood-theme",
  "cycle-profile",
  "settings",
  "birthday",
] as const;
