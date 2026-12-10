import { msg } from "@lingui/core/macro";
import type { Scope } from "@period/core/types/access";

/** What each scope is called, and what it lets the other person see, in words she can weigh before she ticks it. */
export const SCOPE_NAMES = {
  "support-signal": {
    name: msg`"I could use support" signal`,
    about: msg`One tap tells them you could use support today. No reason is given.`,
  },
  "period-window": {
    name: msg`When my period is likely`,
    about: msg`The days of your next periods, as dates. Never what you log.`,
  },
  phase: {
    name: msg`Where I am in my cycle`,
    about: msg`One word for today: period, before my period, or neither.`,
  },
  "fertility-window": {
    name: msg`My fertile days`,
    about: msg`An estimate of your fertile days. Asks you to confirm it is you first.`,
  },
} as const satisfies Record<Scope, { name: unknown; about: unknown }>;

/** The scopes she can switch on. */
export const VIEW_SCOPES = [
  "support-signal",
  "period-window",
  "phase",
  "fertility-window",
] as const;
