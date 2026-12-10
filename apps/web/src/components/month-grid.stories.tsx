import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { LEGEND_STATES } from "../constants/day-state-names.ts";
import { Legend } from "./legend.tsx";
import { MonthGrid } from "./month-grid.tsx";

/** December 2026: a logged period, the question about an assumed one, then a forecast and fertile days. */
const STATES: Record<string, CalendarDayState> = {
  "2026-12-01": "logged-period",
  "2026-12-02": "logged-period",
  "2026-12-03": "logged-period",
  "2026-12-04": "logged-period",
  "2026-12-05": "assumed-period",
  "2026-12-12": "fertile-possible",
  "2026-12-13": "fertile-likely",
  "2026-12-14": "fertile-likely",
  "2026-12-25": "less-likely-period",
  "2026-12-26": "possible-period",
  "2026-12-27": "likely-period",
  "2026-12-28": "likely-period",
  "2026-12-29": "possible-period",
  "2026-12-30": "less-likely-period",
};

const meta = {
  title: "Calendar/MonthGrid",
  component: MonthGrid,
  args: {
    year: 2026,
    month: 12,
    today: "2026-12-09",
    firstDay: 1,
    stateOf: (date) => STATES[date] ?? "none",
    hasEntry: (date) => ["2026-12-01", "2026-12-07"].includes(date),
    onSelect: fn(),
    onStep: fn(),
  },
  argTypes: {
    firstDay: { control: { type: "range", min: 1, max: 7, step: 1 } },
    month: { control: { type: "range", min: 1, max: 12, step: 1 } },
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
        <div className="mt-4">
          <Legend states={LEGEND_STATES} />
        </div>
      </main>
    ),
  ],
} satisfies Meta<typeof MonthGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Every state has its own pattern and its own words. Tab goes to today and no further, because the grid is one
 * tab stop. Arrow keys move by a day or a week and stop at the ends of the month, Home and End jump to the
 * first and last day, and Page up and Page down ask for another month. Enter or a tap picks the day.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const logged = canvas.getByRole("button", {
      name: /^Tuesday, December 1, 2026, Period, logged/,
    });
    await expect(logged).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 5, 2026, Period, assumed, not logged/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 27, 2026, Period, likely/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /December 7, 2026, something logged/ }),
    ).toBeVisible();
    const today = canvas.getByRole("button", { name: /Wednesday, December 9, 2026, today/ });
    await expect(today).toHaveAttribute("tabindex", "0");
    await expect(canvas.getAllByRole("button").filter((b) => b.tabIndex === 0)).toHaveLength(1);

    today.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 10/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 17/ })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("button", { name: /^Tuesday, December 1,/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("button", { name: /^Tuesday, December 1,/ })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("button", { name: /^Thursday, December 31/ })).toHaveFocus();
    await userEvent.keyboard("{PageDown}");
    await expect(args.onStep).toHaveBeenCalledWith(1);

    await userEvent.click(canvas.getByRole("button", { name: /^Saturday, December 12/ }));
    await expect(args.onSelect).toHaveBeenCalledWith("2026-12-12");
  },
};
