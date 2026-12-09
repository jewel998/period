import { cx } from "@period/components/utils/cx";
import { Tooltip } from "@period/ui/components/tooltip";

export type ShareSegment = {
  id: string;
  /** Its colour, as classes. */
  fill: string;
  /** Its share, from 0 to 1. */
  share: number;
  /** What it says, such as "Happy 10%". It is the segment's name for a screen reader and the words in the tooltip. */
  label: string;
};

type ShareBarProps = {
  segments: readonly ShareSegment[];
};

/**
 * One bar split by share, with nothing written on it. Each part says what it is, such as "Happy 10%", in the app's
 * tooltip. Each part is a button, so a keyboard and a screen reader reach every one by name, and a tap opens and
 * closes its tooltip.
 */
export function ShareBar({ segments }: ShareBarProps) {
  return (
    <span className="flex h-6 gap-0.5 pt-0.5">
      {segments.map((segment) => (
        <Tooltip
          key={segment.id}
          text={segment.label}
          tap
          className="flex min-w-6"
          style={{ flex: `${segment.share} 1 0` }}
        >
          <button
            type="button"
            aria-label={segment.label}
            className={cx(
              "size-full rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--color-brand-700)]",
              segment.fill,
            )}
          />
        </Tooltip>
      ))}
    </span>
  );
}
