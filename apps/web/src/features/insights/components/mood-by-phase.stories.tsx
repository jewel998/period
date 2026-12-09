import type { MoodProfile, PhaseMoodStats } from "@period/core/types/mood";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { MoodByPhase } from "./mood-by-phase.tsx";

const none: PhaseMoodStats = {
  share: { happy: 0, calm: 0, energetic: 0, low: 0, irritable: 0 },
  cycles: 0,
  entries: 0,
};
const stats = (share: PhaseMoodStats["share"], cycles: number, entries: number) => ({
  share,
  cycles,
  entries,
});

const profile: MoodProfile = {
  menstrual: stats({ happy: 0.1, calm: 0.2, energetic: 0, low: 0.5, irritable: 0.2 }, 4, 16),
  follicular: stats({ happy: 0.4, calm: 0.3, energetic: 0.3, low: 0, irritable: 0 }, 4, 20),
  fertile: stats({ happy: 0.5, calm: 0.1, energetic: 0.4, low: 0, irritable: 0 }, 4, 12),
  "early-luteal": stats({ happy: 0.2, calm: 0.6, energetic: 0, low: 0.1, irritable: 0.1 }, 2, 5),
  "late-luteal": stats({ happy: 0, calm: 0.2, energetic: 0, low: 0.4, irritable: 0.4 }, 4, 14),
};

const meta = {
  title: "Insights/MoodByPhase",
  component: MoodByPhase,
  args: { profile, asTable: false, onAsTable: fn() },
  // The checkbox is the screen's saved choice. Here it is a plain state, so the story can switch to the table.
  render: function Render(args) {
    const [asTable, setAsTable] = useState(args.asTable);
    return <MoodByPhase {...args} asTable={asTable} onAsTable={setAsTable} />;
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof MoodByPhase>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A bar for each part of the cycle, with every share written under it, and a table. A part with logs
 * in fewer than three cycles says "Not enough logs yet" instead of drawing a guess.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The bars carry no numbers. A part says its share when it is hovered, focused or tapped.
    await expect(canvas.queryByText(/Low 50%/)).toBeNull();
    const low = canvas.getAllByRole("button", { name: /^Low 50%$/ })[0]!;
    await userEvent.hover(low);
    await waitFor(() =>
      expect(
        within(document.body).getByText(/Low 50%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeVisible(),
    );
    await userEvent.unhover(low);
    await expect(canvas.queryByText(/Low 50%/)).toBeNull();
    // The keyboard gets the same words from focus.
    const second = canvas.getAllByRole("button", { name: /%$/ })[1]!;
    second.focus();
    await waitFor(() =>
      expect(
        within(document.body).getByText(/\d+%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeVisible(),
    );
    second.blur();
    await waitFor(() =>
      expect(
        within(document.body).queryByText(/\d+%/, { selector: '[data-slot="tooltip"]' }),
      ).toBeNull(),
    );
    await expect(canvas.getAllByText("Not enough logs yet")).toHaveLength(1);

    await userEvent.click(canvas.getByRole("checkbox", { name: "Show as a table" }));
    const menstrual = canvas.getByRole("table", { name: "Period" });
    await expect(within(menstrual).getAllByRole("row")).toHaveLength(5);
    await expect(within(menstrual).getByRole("row", { name: /Low 50%/ })).toBeVisible();
    await expect(canvas.getAllByRole("table")).toHaveLength(5);
  },
};

/** With no mood logged at all, it explains how to start. */
export const Variants: Story = {
  args: {
    profile: {
      menstrual: none,
      follicular: none,
      fertile: none,
      "early-luteal": none,
      "late-luteal": none,
    },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Pick how you feel on Today/)).toBeVisible();
  },
};
