import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";

/** What each calendar day state is called, in a day's accessible name, the legend and the day sheet. */
export const DAY_STATE_NAMES: Record<Exclude<CalendarDayState, "none">, MessageDescriptor> = {
  "logged-period": msg`Period, logged`,
  "assumed-period": msg`Period, assumed, not logged`,
  "likely-period": msg`Period, likely`,
  "possible-period": msg`Period, possible`,
  "fertile-likely": msg`Fertile, likely`,
  "fertile-possible": msg`Fertile, possible`,
};

/** The states in the order the legend lists them: most certain first. */
export const LEGEND_STATES = [
  "logged-period",
  "assumed-period",
  "likely-period",
  "possible-period",
  "fertile-likely",
  "fertile-possible",
] as const satisfies readonly Exclude<CalendarDayState, "none">[];

/**
 * How each state looks. Every state has its own fill, border and pattern, so none depends on colour
 * alone: a solid fill, a dotted outline with a question mark, a solid outline, a dashed outline with
 * hatching, a teal tint with a bar, and teal dots.
 */
export const DAY_STATE_CLASSES: Record<Exclude<CalendarDayState, "none">, string> = {
  "logged-period": "bg-brand-solid text-white border-2 border-transparent",
  "assumed-period":
    "bg-brand-primary text-primary border-2 border-dotted border-brand after:absolute after:top-px after:right-1 after:text-[10px] after:font-semibold after:content-['?']",
  "likely-period": "bg-brand-primary text-primary border-2 border-brand",
  "possible-period":
    "text-primary border border-dashed border-brand [background-image:repeating-linear-gradient(135deg,var(--color-bg-brand-secondary)_0_2px,transparent_2px_6px)]",
  "fertile-likely":
    "bg-success-primary text-primary border-2 border-[var(--color-bg-success-solid)] after:absolute after:bottom-1 after:h-[3px] after:w-3.5 after:rounded-full after:bg-[var(--color-bg-success-solid)]",
  "fertile-possible":
    "text-primary border border-dashed border-[var(--color-bg-success-solid)] [background-image:radial-gradient(color-mix(in_srgb,var(--color-bg-success-solid)_55%,transparent)_0.9px,transparent_1.2px)] [background-size:7px_7px]",
};
