import type { CycleStrip } from "../utils/cycle-strip.ts";

type CycleStripViewProps = {
  strip: CycleStrip;
  labels: {
    /** The whole strip in a sentence, for a screen reader. The picture adds nothing the sentence does not say. */
    summary: string;
    period: string;
    fertile: string;
    today: string;
  };
};

/** Where a cycle day sits along the strip, as a percentage of its width. A day is the middle of its slot. */
const at = (day: number, total: number) => ((day - 0.5) / total) * 100;
const slot = (from: number, to: number, total: number) => ({
  left: `${((from - 1) / total) * 100}%`,
  width: `${((to - from + 1) / total) * 100}%`,
});

/**
 * One cycle as a row: the period at the start, the fertile days after it, and a ring for today. Each part has a
 * different shape and position as well as colour, and a legend names them, so nothing depends on colour alone. The
 * picture is hidden from a screen reader and replaced by one sentence.
 */
export function CycleStripView({ strip, labels }: CycleStripViewProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="sr-only">{labels.summary}</p>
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
      <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-secondary">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-[var(--color-brand-500)]" />
          {labels.period}
        </li>
        {strip.fertile && (
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-[var(--color-bg-success-solid)]" />
            {labels.fertile}
          </li>
        )}
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-full border-[3px] border-primary outline-2 outline-[var(--color-brand-700)]" />
          {labels.today}
        </li>
      </ul>
    </div>
  );
}
