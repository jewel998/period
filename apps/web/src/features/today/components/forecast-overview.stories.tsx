import type { IntervalNote, StartRecord } from "@period/core/types/cycle-pattern";
import type { CycleMode } from "@period/core/types/cycle-profile";
import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import { predictNext } from "@period/core/utils/cycle/predict-next";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { ForecastOverview } from "./forecast-overview.tsx";

const STARTS: StartRecord[] = [
  { date: "2026-09-10", periodDays: 5 },
  { date: "2026-10-08", periodDays: 5 },
  { date: "2026-11-05", periodDays: 5 },
];

/** A real forecast from the engine, so the story shows exactly what the app would. */
function forecastFor(
  today: string,
  options: { starts?: StartRecord[]; notes?: Record<string, IntervalNote>; mode?: CycleMode } = {},
) {
  return predictNext({
    starts: options.starts ?? STARTS,
    notes: options.notes ?? {},
    profile: { ...defaultProfile(), mode: options.mode ?? "normal" },
    today,
  });
}

const SCENARIOS = [
  { label: "A period was due and not logged", forecast: forecastFor("2026-12-09") },
  {
    label: "She says it has not started",
    forecast: forecastFor("2026-12-09", { notes: { "2026-12-03": "not-started" } }),
  },
  {
    label: "May have gone unlogged",
    forecast: forecastFor("2027-01-30", { notes: { "2026-12-03": "not-started" } }),
  },
  { label: "Nothing logged yet", forecast: forecastFor("2026-12-09", { starts: [] }) },
  { label: "Paused", forecast: forecastFor("2026-12-09", { mode: "pregnant" }) },
] as const;

const meta = {
  title: "Today/ForecastOverview",
  component: ForecastOverview,
  args: {
    forecast: forecastFor("2026-11-12"),
    onLog: fn(),
    onConfirmStart: fn(),
    onNotStarted: fn(),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ForecastOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Eight days into a cycle: how many days to the next period as one big number, the strip with the period, the fertile
 * days and today on it, and the few days the start could shift by. "Why this?" opens the reasons behind it.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/days to your period/)).toBeVisible();
    await expect(canvas.getByText(/Cycle day 8 of about/)).toBeVisible();
    // The line is named in words: one for the screen reader above it and one in the key under it.
    await expect(canvas.getAllByText("Next period")).toHaveLength(2);
    await expect(canvas.getByText("Last period")).toBeVisible();
    await expect(canvas.getByText("Today")).toBeVisible();
    // "Rough guess" says what it means when it is hovered, focused or tapped.
    const meter = canvas.getByRole("button", { name: "Forecast: Rough guess" });
    await userEvent.hover(meter);
    await expect(await within(document.body).findByRole("tooltip")).toHaveTextContent(
      /not much history yet/,
    );
    await userEvent.unhover(meter);
    await expect(within(document.body).queryByRole("tooltip")).toBeNull();
    await userEvent.click(canvas.getByText("Why this?"));
    await expect(canvas.getByText(/ranges are wide/)).toBeVisible();
  },
};

/**
 * Every state the forecast can be in: nothing logged, a period that was due and not logged (it asks), a
 * period she says has not come, one that may have gone unlogged, and paused. None of the wording mentions
 * pregnancy, and the question buttons call back with the date.
 */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      {SCENARIOS.map(({ label, forecast }) => (
        <ForecastOverview key={label} {...args} label={label} forecast={forecast} />
      ))}
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Did your period start around/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Yes, it started" }));
    await expect(args.onConfirmStart).toHaveBeenCalledWith("2026-12-03");
    await userEvent.click(canvas.getByRole("button", { name: "Not yet" }));
    await expect(args.onNotStarted).toHaveBeenCalledWith("2026-12-03");
    await expect(canvas.getByText("Period 6 days late")).toBeVisible();
    await expect(canvas.getByText("Did you miss logging a period?")).toBeVisible();
    await expect(canvas.getByText("No period logged yet")).toBeVisible();
    await expect(canvas.getByText("Predictions are paused")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Log a period" })[0]!);
    await expect(args.onLog).toHaveBeenCalled();
  },
};
