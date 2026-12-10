import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { SharedCalendar } from "./shared-calendar.tsx";

const win = (start: string, end: string) => ({ start, end });

const meta = {
  title: "People/SharedCalendar",
  component: SharedCalendar,
  args: {
    today: "2026-12-10",
    firstDay: 1,
    views: {
      "period-window": {
        v: 1,
        cycles: [
          { likely: win("2026-12-20", "2026-12-24"), possible: win("2026-12-18", "2026-12-26") },
          { likely: win("2027-01-17", "2027-01-21"), possible: win("2027-01-13", "2027-01-25") },
        ],
        irregular: false,
      },
      "fertility-window": {
        v: 1,
        windows: [
          { ovulation: win("2026-12-31", "2027-01-02"), fertile: win("2026-12-28", "2027-01-01") },
        ],
        suppressed: false,
      },
    },
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof SharedCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Someone's calendar as they shared it: likely period days, the days around them, and fertile days if they gave those.
 * It starts at this month and goes as far as what was shared. Tapping a day reads its state in words. The dates are not
 * listed again beside it. Nothing here is something they logged.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "December 2026" })).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /^Sunday, December 20, 2026, Period, likely/ }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Previous month" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: /^Monday, December 21, 2026/ }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Period, likely");

    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByRole("heading", { name: "January 2027" })).toBeVisible();
    // Nothing was shared past January, so the calendar stops there.
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
    await expect(canvas.getByText("These dates are estimates and can move.")).toBeVisible();
  },
};

/** Without the fertile days only the periods are drawn, and a view that is not dates is never drawn. */
export const Variants: Story = {
  args: {
    views: {
      "period-window": {
        v: 1,
        cycles: [
          { likely: win("2026-12-20", "2026-12-24"), possible: win("2026-12-18", "2026-12-26") },
          { likely: win("not a date", "2027-01-21"), possible: win("2027-01-13", "2027-01-25") },
        ],
        irregular: true,
      },
      "fertility-window": { v: 1, windows: [], suppressed: true },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText(/Fertile, likely/)).toBeNull();
    await expect(canvas.getByText(/wide guesses/)).toBeVisible();
    await expect(
      canvas.getByText(/vary too much to say when their fertile days are/),
    ).toBeVisible();
    // The second period had dates that are not dates, so it is not drawn and the calendar stops in December.
    await expect(canvas.getByRole("button", { name: "Next month" })).toBeDisabled();
  },
};
