import type { LengthRange } from "@period/core/types/cycle-profile";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

import { RangeStepper } from "./range-stepper.tsx";

function Demo({ start }: { start: LengthRange }) {
  const [value, setValue] = useState(start);
  return (
    <RangeStepper
      label="Days between periods"
      value={value}
      onChange={setValue}
      min={15}
      max={120}
    />
  );
}

const meta = {
  title: "UI/RangeStepper",
  component: RangeStepper,
  args: {
    label: "Days between periods",
    value: { shortest: 24, usual: 28, longest: 38 },
    onChange: () => {},
    min: 15,
    max: 120,
  },
  decorators: [
    (Story) => (
      <div className="w-80 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RangeStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Press plus and minus, or type. Raising "Shortest" past "Usual" pushes "Usual" up, and lowering "Longest" below
 * "Usual" pulls it down, so the order always holds. The buttons stop at the limits.
 */
export const Default: Story = {
  render: () => <Demo start={{ shortest: 24, usual: 28, longest: 38 }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = (name: string) => canvas.getByRole("group", { name: new RegExp(name) });
    const shortest = canvas.getByRole("textbox", { name: "Shortest" });
    const usual = canvas.getByRole("textbox", { name: "Usual" });
    await userEvent.click(canvas.getByRole("button", { name: "Increase Usual" }));
    await expect(usual).toHaveValue("29 days");
    for (let i = 0; i < 8; i += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Increase Shortest" }));
    }
    await expect(shortest).toHaveValue("32 days");
    await expect(usual).toHaveValue("32 days");
    await expect(field("Days between periods")).toBeVisible();
  },
};
