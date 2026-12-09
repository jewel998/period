import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";

import { pickOption } from "../../../utils/pick-option.ts";
import { RegionSection } from "./region-section.tsx";

const meta = {
  title: "Settings/RegionSection",
  component: RegionSection,
  args: {
    weekStart: null,
    onWeekStart: fn(),
    lang: null,
    languages: [
      { id: "en", nativeName: "English" },
      { id: "hi", nativeName: "हिन्दी" },
      { id: "bn", nativeName: "বাংলা" },
    ],
    onLang: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
  render: function Render(args) {
    const [weekStart, setWeekStart] = useState(args.weekStart);
    const [lang, setLang] = useState(args.lang);
    return (
      <RegionSection
        {...args}
        lang={lang}
        onLang={(next) => {
          setLang(next);
          args.onLang(next);
        }}
        weekStart={weekStart}
        onWeekStart={(next) => {
          setWeekStart(next);
          args.onWeekStart(next);
        }}
      />
    );
  },
} satisfies Meta<typeof RegionSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The language and the first day of the week follow the device until she picks, and "System" or "Language default" goes back. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    // Each language is written in itself, and picking one hands its id over.
    await pickOption(canvasElement, "Language", "हिन्दी");
    await expect(args.onLang).toHaveBeenLastCalledWith("hi");
    await pickOption(canvasElement, "Language", "System");
    await expect(args.onLang).toHaveBeenLastCalledWith(null);
    await pickOption(canvasElement, "The week starts on", "Sunday");
    await expect(args.onWeekStart).toHaveBeenLastCalledWith(7);
    await pickOption(canvasElement, "The week starts on", "Language default");
    await expect(args.onWeekStart).toHaveBeenLastCalledWith(null);
  },
};
