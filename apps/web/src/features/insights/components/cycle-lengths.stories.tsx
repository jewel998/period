import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { summarise } from "../utils/cycle-stats.ts";
import { CycleLengths } from "./cycle-lengths.tsx";

const lengths = [
  { start: "2026-03-02", length: 28 },
  { start: "2026-03-30", length: 30 },
  { start: "2026-04-29", length: 27 },
  { start: "2026-05-26", length: 33 },
  { start: "2026-06-28", length: 29 },
];

const meta = {
  title: "Insights/CycleLengths",
  component: CycleLengths,
  args: {
    lengths,
    summary: summarise(lengths.map((l) => l.length)),
    asTable: false,
    onAsTable: fn(),
  },
  // The checkbox is the screen's saved choice. Here it is a plain state, so the story can switch to the table.
  render: function Render(args) {
    const [asTable, setAsTable] = useState(args.asTable);
    return <CycleLengths {...args} asTable={asTable} onAsTable={setAsTable} />;
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof CycleLengths>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The average and the extremes, one bar for each cycle, and a table with the same numbers. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(
        /usually run about 29 days. The shortest was 27 days and the longest was 33 days/,
      ),
    ).toBeVisible();
    await expect(
      within(canvas.getByRole("list", { name: "Length of each cycle" })).getAllByRole("listitem"),
    ).toHaveLength(5);

    await userEvent.click(canvas.getByRole("checkbox", { name: "Show as a table" }));
    const table = canvas.getByRole("table", { name: "Length of each cycle" });
    await expect(within(table).getAllByRole("row")).toHaveLength(6);
    await expect(within(table).getByRole("cell", { name: "33" })).toBeVisible();
  },
};

/** Before there are two logged starts there is nothing to chart, and it says what to do. */
export const Variants: Story = {
  args: { lengths: [], summary: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Log the start of a few periods/)).toBeVisible();
    await expect(canvas.queryByRole("checkbox")).toBeNull();
  },
};
