import type { CycleStrip } from "../utils/cycle-strip.ts";

type CycleStripViewProps = {
  strip: CycleStrip;
  /** The whole strip in a sentence, for a screen reader. The picture adds nothing the sentence does not say. */
  summary: string;
};

/** Where a cycle day sits along the strip, as a percentage of its width. A day is the middle of its slot. */
const at = (day: number, total: number) => ((day - 0.5) / total) * 100;
const slot = (from: number, to: number, total: number) => ({
  left: `${((from - 1) / total) * 100}%`,
  width: `${((to - from + 1) / total) * 100}%`,
});

/**
 * One cycle as a row: the period at the start, the fertile days after it, and a ring for today. The dates beside it
 * name the period and the fertile days, and the picture is hidden from a screen reader and replaced by one sentence.
 */
export function CycleStripView({ strip, summary }: CycleStripViewProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="sr-only">{summary}</p>
      <div aria-hidden="true" className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--color-brand-500)_14%,var(--color-bg-primary))]" />
        <div
          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[var(--color-brand-500)]"
          style={slot(strip.period.from, strip.period.to, strip.total)}
        />
        {strip.fertile && (
          <div
            className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[var(--color-bg-success-solid)]"
            style={slot(strip.fertile.from, strip.fertile.to, strip.total)}
          />
        )}
        <div
          className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-primary bg-[var(--color-bg-primary)] outline-2 outline-[var(--color-brand-700)]"
          style={{ left: `${at(strip.today, strip.total)}%` }}
        />
      </div>
    </div>
  );
}
