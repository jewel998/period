import type { StartForecast } from "@period/core/types/forecast";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { ComingUp } from "./coming-up.tsx";

/** A cycle of 28 days, each period's chances wider than the last. */
const starts: StartForecast[] = [0, 1, 2, 3, 4, 5].map((i) => {
  const day = 14 + i * 28;
  const date = (offset: number) => {
    const at = new Date(Date.UTC(2026, 11, 1 + day + offset));
    return at.toISOString().slice(0, 10);
  };
  return {
    cycle: i + 1,
    median: date(0),
    likely: { from: date(-2 - i), to: date(2 + i) },
    possible: { from: date(-5 - 3 * i), to: date(5 + 3 * i) },
  };
});

const meta = {
  title: "Calendar/ComingUp",
  component: ComingUp,
  args: { starts },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof ComingUp>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One row for each period the forecast reaches, about six months, each with the date to plan round and two ranges that
 * widen further out. With no periods, nothing is drawn.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Coming up" })).toBeVisible();
    await expect(canvas.getAllByText(/^Period around /)).toHaveLength(6);
    await expect(canvas.getAllByText(/Half the time: .* Nine in ten: /)).toHaveLength(6);
    await expect(canvas.getByText(/wider guesses/)).toBeVisible();
  },
};
