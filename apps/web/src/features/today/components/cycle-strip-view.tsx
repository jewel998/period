import { useLingui } from "@lingui/react/macro";
import { useLayoutEffect, useRef, useState } from "react";

import type { CycleStrip } from "../utils/cycle-strip.ts";
import { type LabelPlace, placeLabels } from "../utils/place-labels.ts";

type CycleStripViewProps = {
  strip: CycleStrip;
  /** Today is inside the period, so it is "this period" and not "last period". */
  inPeriod: boolean;
  /** The whole strip in a sentence, for a screen reader. The picture adds nothing the sentence does not say. */
  summary: string;
};

/** Where a cycle day sits along the strip, as a percentage of its width. A day is the middle of its slot. */
const at = (day: number, total: number) => ((day - 0.5) / total) * 100;
const slot = (from: number, to: number, total: number) => ({
  left: `${((from - 1) / total) * 100}%`,
  width: `${((to - from + 1) / total) * 100}%`,
});
/** The middle of a run of days, as a share of the strip's width from 0 to 1. */
const middle = (from: number, to: number, total: number) =>
  (from - 1 + (to - from + 1) / 2) / total;

/**
 * The colours, each used for a part of the line and for the words that name it, so the eye can join them. The words
 * are mixed towards the text colour, which keeps them readable on the card in light and in dark.
 */
const PAST = "bg-[color-mix(in_srgb,var(--color-brand-500)_50%,var(--color-bg-primary))]";
const NEXT = "bg-[var(--color-brand-500)]";
const FERTILE = "bg-[var(--color-fertile)]";
const PAST_TEXT = "text-[color-mix(in_srgb,var(--color-brand-500)_45%,var(--color-text-primary))]";
const NEXT_TEXT = "text-[color-mix(in_srgb,var(--color-brand-500)_70%,var(--color-text-primary))]";
const FERTILE_TEXT = "text-[color-mix(in_srgb,var(--color-fertile)_55%,var(--color-text-primary))]";

/** The height of one line of names, and the space between two lines of them, in pixels. */
const LINE = 16;
const ROW_GAP = 2;
const NAME =
  "absolute top-0 text-xs leading-4 font-medium whitespace-nowrap @max-[17rem]:text-[11px]";

/**
 * One cycle as a line: the period at the start, the fertile days after it, a ring for today, and a notch at the end
 * where the next period begins. Each part is named under the line in its own colour, centred on it. "Today" is over the
 * ring. The names are measured, so they stay inside the card and never cover one another: they move apart, and if the
 * card is too narrow for all of them in one row, the middle one drops to a second row. They get smaller when the card
 * is narrow. The dates are not repeated, they are above the line. The picture is hidden from a screen reader and
 * replaced by one sentence.
 */
export function CycleStripView({ strip, inPeriod, summary }: CycleStripViewProps) {
  const { t } = useLingui();
  const today = at(strip.today, strip.total);
  const line = useRef<HTMLDivElement>(null);
  const todayName = useRef<HTMLSpanElement>(null);
  const lastName = useRef<HTMLSpanElement>(null);
  const fertileName = useRef<HTMLSpanElement>(null);
  const nextName = useRef<HTMLSpanElement>(null);
  const [places, setPlaces] = useState<Record<string, LabelPlace>>({});
  const [todayLeft, setTodayLeft] = useState<number | null>(null);
  const [rows, setRows] = useState(1);
  const fertile = strip.fertile;
  const { total } = strip;
  const periodTo = strip.period.to;

  // The names are placed from their real widths, so this runs before the first paint and again when the card or a
  // word changes width.
  useLayoutEffect(() => {
    const lineEl = line.current;
    const todayEl = todayName.current;
    const lastEl = lastName.current;
    const nextEl = nextName.current;
    if (!lineEl || !todayEl || !lastEl || !nextEl) return undefined;
    const fertileEl = fertileName.current;
    const measure = () => {
      const width = lineEl.clientWidth;
      const half = todayEl.offsetWidth / 2;
      const ring = (width * today) / 100;
      setTodayLeft(clampTo(ring - half, 0, Math.max(width - todayEl.offsetWidth, 0)));
      const specs = [
        { key: "last", width: lastEl.offsetWidth, centre: middle(1, periodTo, total) * width },
        ...(fertile && fertileEl
          ? [
              {
                key: "fertile",
                width: fertileEl.offsetWidth,
                centre: middle(fertile.from, fertile.to, total) * width,
              },
            ]
          : []),
        { key: "next", width: nextEl.offsetWidth, centre: "end" as const },
      ];
      const next = placeLabels(specs, width);
      setPlaces(next);
      setRows(Object.values(next).some((place) => place.row === 1) ? 2 : 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    for (const el of [lineEl, todayEl, lastEl, nextEl, fertileEl]) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [today, total, periodTo, fertile]);

  const place = (key: string) => {
    const spot = places[key];
    return { left: spot?.left ?? 0, top: (spot?.row ?? 0) * (LINE + ROW_GAP) };
  };

  return (
    <div className="@container flex w-full flex-col gap-1.5">
      <p className="sr-only">{summary}</p>
      <div aria-hidden="true" className="flex flex-col gap-1">
        {/* "Today" over the ring, centred on it unless that would leave the card. */}
        <div className="relative" style={{ height: LINE }}>
          <span
            ref={todayName}
            className={`${NAME} font-semibold text-primary`}
            style={{ left: todayLeft ?? 0 }}
          >
            {t`Today`}
          </span>
        </div>
        <div ref={line} className="relative h-6">
          <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--color-brand-500)_14%,var(--color-bg-primary))]" />
          <div
            className={`absolute top-1/2 h-3 -translate-y-1/2 rounded-full ${PAST}`}
            style={slot(strip.period.from, strip.period.to, strip.total)}
          />
          {strip.fertile && (
            <div
              className={`absolute top-1/2 h-3 -translate-y-1/2 rounded-full ${FERTILE}`}
              style={slot(strip.fertile.from, strip.fertile.to, strip.total)}
            />
          )}
          {/* The next period starts where the line ends. */}
          <div
            className={`absolute top-1/2 right-0 h-3 w-2 -translate-y-1/2 rounded-full ${NEXT}`}
          />
          <div
            className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-primary bg-[var(--color-bg-primary)] outline-2 outline-[var(--color-brand-700)]"
            style={{ left: `${today}%` }}
          />
        </div>
        {/* The names of the parts, each under its own part and in its colour. */}
        <div className="relative" style={{ height: rows * LINE + (rows - 1) * ROW_GAP }}>
          <span ref={lastName} className={`${NAME} ${PAST_TEXT}`} style={place("last")}>
            {inPeriod ? t`This period` : t`Last period`}
          </span>
          {strip.fertile && (
            <span ref={fertileName} className={`${NAME} ${FERTILE_TEXT}`} style={place("fertile")}>
              {t`Fertile days`}
            </span>
          )}
          <span ref={nextName} className={`${NAME} ${NEXT_TEXT}`} style={place("next")}>
            {t`Next period`}
          </span>
        </div>
      </div>
    </div>
  );
}

const clampTo = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
