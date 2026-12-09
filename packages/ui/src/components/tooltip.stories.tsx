import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Tooltip } from "./tooltip.tsx";

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  // The story draws its own button inside, so `children` here is only to satisfy the type.
  args: { text: "Low: not much history yet, or it varies a lot.", tap: true, children: null },
  argTypes: { tap: { control: "boolean" }, text: { control: "text" } },
  decorators: [
    (Story) => (
      <div className="flex justify-between p-4 pt-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Tooltip {...args} className="inline-flex">
      {(describedBy) => (
        <button
          type="button"
          aria-label="About this forecast"
          aria-describedby={describedBy}
          className="min-h-11 min-w-11 rounded-full bg-secondary"
        >
          <span aria-hidden="true">?</span>
        </button>
      )}
    </Tooltip>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The one tooltip of the app: a label with an arrow above what it explains. It opens for a mouse over it and for
 * keyboard focus, and with `tap` also when it is tapped, and Escape or a tap elsewhere closes it. Beside the screen's
 * edge it moves in and its arrow keeps pointing at the control.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    const trigger = canvas.getByRole("button", { name: "About this forecast" });
    await userEvent.hover(trigger);
    // It is drawn on the page, outside the story, so no container can cut it off, and it describes the button.
    const tip = await page.findByRole("tooltip");
    await expect(tip).toHaveTextContent(args.text);
    await expect(trigger).toHaveAccessibleDescription(args.text);
    // The arrow is part of it.
    await expect(tip.querySelector('[data-slot="tooltip-arrow"]')).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect(page.queryByRole("tooltip")).toBeNull();
    await userEvent.unhover(trigger);
  },
};
