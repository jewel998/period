import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { AppearanceSection } from "./appearance-section.tsx";

const meta = {
  title: "Settings/AppearanceSection",
  component: AppearanceSection,
  args: {
    mode: "system",
    theme: null,
    palettes: [
      { id: "rose", name: "Rose", swatch: "#d9577a" },
      { id: "sage", name: "Sage", swatch: "#4f8a6f" },
      { id: "dusk", name: "Dusk", swatch: "#5f5aa8" },
    ],
    onMode: fn(),
    onTheme: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AppearanceSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick light, dark or the device's setting, and a palette. The first palette is chosen until she picks one. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Rose" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(args.onMode).toHaveBeenCalledWith("dark");
    await userEvent.click(canvas.getByRole("radio", { name: "Sage" }));
    await expect(args.onTheme).toHaveBeenCalledWith("sage");
  },
};
