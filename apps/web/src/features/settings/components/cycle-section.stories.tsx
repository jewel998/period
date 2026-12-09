import { defaultProfile } from "@period/core/utils/cycle/default-profile";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { pickOption } from "../../../utils/pick-option.ts";
import { CycleSection } from "./cycle-section.tsx";

const meta = {
  title: "Settings/CycleSection",
  component: CycleSection,
  args: { profile: { ...defaultProfile(), regularity: "regular" }, onSave: fn() },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof CycleSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Four short steps: how regular, your numbers, right now, fine tuning. "I don't know" replaces the two ranges
 * with a note, Back keeps every answer, and a custom number of days from ovulation appears only when the typical
 * value is turned off. Save is on the last step and hands back the whole profile.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const next = () => userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Step 1 of 4")).toBeVisible();

    await pickOption(canvasElement, "How regular is your cycle?", "I don't know");
    await next();
    await expect(canvas.queryByRole("textbox", { name: "Usual" })).toBeNull();
    await expect(canvas.getByText(/You said you do not know/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await pickOption(canvasElement, "How regular is your cycle?", "Fairly regular");
    await next();
    await expect(canvas.getAllByRole("textbox", { name: "Usual" })).toHaveLength(2);

    await next();
    await pickOption(canvasElement, "Which of these fits you now?", "Hormonal contraception");
    await pickOption(canvasElement, "How should the app learn?", "Use only my numbers");

    await next();
    await expect(canvas.queryByRole("button", { name: "Next" })).toBeNull();
    // Only the gap stepper shows until the typical number is turned off.
    await expect(canvas.getAllByRole("textbox", { name: "Days" })).toHaveLength(1);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Use the typical number" }));
    await expect(canvas.getAllByRole("textbox", { name: "Days" })).toHaveLength(2);
    await userEvent.click(canvas.getAllByRole("button", { name: "Increase Days" })[0]!);
    await expect(canvas.getAllByRole("textbox", { name: "Days" })[0]!).toHaveValue("13 days");
    await expect(args.onSave).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        regularity: "regular",
        mode: "hormonal-contraception",
        learning: "profile-only",
        lutealDays: 13,
      }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
  },
};
