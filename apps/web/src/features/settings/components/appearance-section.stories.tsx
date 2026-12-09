import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";

import { pickOption } from "../../../utils/pick-option.ts";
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
    customSeed: null,
    view: {
      decision: { themeId: "lavender", reason: "off" },
      loggedToday: null,
      evidenceCycles: null,
    },
    onMode: fn(),
    onTheme: fn(),
    onAdaptive: fn(),
    onDiscreet: fn(),
    onCustomSeed: fn(),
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

    // Her own colour: picking one hands it over, and then it is a palette of its own in the list.
    fireEvent.input(canvas.getByLabelText("Make a palette from my own colour"), {
      target: { value: "#2f7d57" },
    });
    await expect(args.onCustomSeed).toHaveBeenCalledWith("#2f7d57");

    await pickOption(canvasElement, "Let colours follow how I feel", "Logged, and my pattern");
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
