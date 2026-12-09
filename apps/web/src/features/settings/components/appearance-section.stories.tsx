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
      { id: "lavender", name: "Lavender", swatch: "#7f56d9" },
      { id: "rose", name: "Rose", swatch: "#d9577a" },
      { id: "sage", name: "Sage", swatch: "#4f8a6f" },
    ],
    adaptive: "off",
    discreet: false,
    view: {
      decision: { themeId: "lavender", reason: "off" },
      loggedToday: null,
      evidenceCycles: null,
    },
    onMode: fn(),
    onTheme: fn(),
    onAdaptive: fn(),
    onDiscreet: fn(),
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

/**
 * Pick light, dark or the device's setting, a palette, and whether colours follow how she feels. The default palette
 * is shown as chosen until she picks another, and "Why this colour?" explains today's palette in words that never
 * name a predicted mood.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Lavender" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(args.onMode).toHaveBeenCalledWith("dark");
    await userEvent.click(canvas.getByRole("radio", { name: "Sage" }));
    await expect(args.onTheme).toHaveBeenCalledWith("sage");

    await userEvent.click(canvas.getByRole("radio", { name: "Logged, and my pattern" }));
    await expect(args.onAdaptive).toHaveBeenCalledWith("logged+predicted");
    await userEvent.click(canvas.getByRole("checkbox", { name: /Discreet look/ }));
    await expect(args.onDiscreet).toHaveBeenCalledWith(true);

    await userEvent.click(canvas.getByText("Why this colour?"));
    await expect(canvas.getByText(/Colours do not follow your mood/)).toBeVisible();
  },
};

/** The explanation for a colour that came from a logged mood, and for one that came from her own pattern. */
export const Variants: Story = {
  args: {
    adaptive: "logged+predicted",
    view: {
      decision: { themeId: "ocean", reason: "predicted", confidence: "high" },
      loggedToday: null,
      evidenceCycles: 5,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Why this colour?"));
    await expect(canvas.getByText(/from 5 earlier cycles point to this colour/)).toBeVisible();
    // A predicted colour never names a mood.
    await expect(canvas.queryByText(/Happy|Calm|Low|Irritable|Energetic/)).toBeNull();
  },
};
