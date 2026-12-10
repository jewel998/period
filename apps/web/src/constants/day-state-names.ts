import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";

/** What each calendar day state is called, in a day's accessible name, the legend and the day sheet. */
export const DAY_STATE_NAMES: Record<Exclude<CalendarDayState, "none">, MessageDescriptor> = {
  "logged-period": msg`Period, logged`,
  "assumed-period": msg`Period, assumed, not logged`,
  "likely-period": msg`Period, likely`,
  "possible-period": msg`Period, possible`,
  "less-likely-period": msg`Period, less likely`,
  "fertile-likely": msg`Fertile, likely`,
  "fertile-possible": msg`Fertile, possible`,
};

/** The states in the order the legend lists them: most certain first. */
export const LEGEND_STATES = [
  "logged-period",
  "assumed-period",
  "likely-period",
  "possible-period",
  "less-likely-period",
  "fertile-likely",
  "fertile-possible",
] as const satisfies readonly Exclude<CalendarDayState, "none">[];

/**
 * How each state looks, in soft tints of the palette, so the calendar is calm to look at. Every state has its own
 * fill, border and marker, so none depends on colour alone: a soft solid fill, a dotted outline with a question
 * mark, a light outline, a dashed outline with a dashed bar, a faint dotted outline with no fill, a green tint with a solid bar, and a dashed green
 * outline with a dotted bar.
 *
 * The fills are mixed over the page colour, not taken from a palette step, because a palette step is light in
 * light mode and mid-tone in dark mode, which left white text below 4.5 to 1. The markers sit under the number, not
 * behind it, so the number is always plain text on a plain colour, which a contrast checker can verify. It cannot
 * read a number drawn over a gradient or over a pseudo-element.
 */
// Tailwind reads class names as plain text, so each one is written out in full below.
export const DAY_STATE_CLASSES: Record<Exclude<CalendarDayState, "none">, string> = {
  "logged-period":
    "bg-[color-mix(in_srgb,var(--color-brand-500)_55%,white)] text-[var(--color-brand-950)] font-semibold border-2 border-transparent",
  "assumed-period":
    "bg-[color-mix(in_srgb,var(--color-brand-500)_12%,var(--color-bg-primary))] text-primary border-2 border-dotted border-[var(--color-brand-300)] after:absolute after:top-px after:right-1 after:text-[10px] after:font-semibold after:text-primary after:content-['?']",
  "likely-period":
    "bg-[color-mix(in_srgb,var(--color-brand-500)_16%,var(--color-bg-primary))] text-primary border-2 border-[var(--color-brand-300)]",
  "possible-period":
    "bg-[color-mix(in_srgb,var(--color-brand-500)_6%,var(--color-bg-primary))] text-primary border border-dashed border-[var(--color-brand-300)] after:absolute after:bottom-1 after:h-[3px] after:w-4 after:content-[''] after:[background-image:repeating-linear-gradient(90deg,var(--color-brand-300)_0_4px,transparent_4px_7px)]",
  "less-likely-period":
    "bg-transparent text-primary border border-dotted border-[color-mix(in_srgb,var(--color-brand-300)_70%,transparent)]",
  "fertile-likely":
    "bg-[color-mix(in_srgb,var(--color-fertile)_14%,var(--color-bg-primary))] text-primary border-2 border-[color-mix(in_srgb,var(--color-fertile)_55%,white)] after:absolute after:bottom-1 after:h-[3px] after:w-3.5 after:rounded-full after:bg-[color-mix(in_srgb,var(--color-fertile)_55%,white)]",
  "fertile-possible":
    "bg-[color-mix(in_srgb,var(--color-fertile)_6%,var(--color-bg-primary))] text-primary border border-dashed border-[color-mix(in_srgb,var(--color-fertile)_55%,white)] after:absolute after:bottom-1 after:h-1 after:w-4 after:content-[''] after:[background-image:radial-gradient(circle,color-mix(in_srgb,var(--color-fertile)_55%,white)_1.2px,transparent_1.6px)] after:[background-size:5px_4px]",
};
