import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { IconToggleGroup, type IconToggleOption } from "./icon-toggle-group.tsx";

type Mode = "system" | "light" | "dark";

const options: IconToggleOption<Mode>[] = [
  { value: "system", label: "System", icon: "monitor" },
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
];

const meta = {
  title: "UI/IconToggleGroup",
  component: IconToggleGroup<Mode>,
  args: { label: "Light or dark", value: "system", options, onChange: fn() },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IconToggleGroup
        {...args}
        value={value}
        onChange={(next) => {
          setValue(next);
          args.onChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IconToggleGroup<Mode>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Three icon buttons joined into one group. Only one is on, the arrow keys move between them, and each says its name in a tooltip. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "System" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(args.onChange).toHaveBeenLastCalledWith("dark");
    await expect(canvas.getByRole("radio", { name: "Dark" })).toBeChecked();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onChange).toHaveBeenLastCalledWith("light");
  },
};
