import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { pickOption } from "../../../utils/pick-option.ts";
import { CycleSetup } from "./cycle-setup.tsx";

const meta = {
  title: "Setup/CycleSetup",
  component: CycleSetup,
  args: { today: "2026-12-09", onSave: fn() },
  decorators: [
    (Story) => (
      <main className="mx-auto min-h-dvh max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof CycleSetup>;

export default meta;
type Story = StoryObj<typeof meta>;

async function pick(canvas: ReturnType<typeof within>, field: RegExp, option: string) {
  await userEvent.click(canvas.getByRole("button", { name: field }));
  await userEvent.click(within(document.body).getByRole("option", { name: option }));
}

/**
 * Three steps. Next stays off until she says how regular her cycle is. "I don't know" replaces the numbers with a
 * note and keeps typical figures, and the other two show a stepper for the days between periods and for the days
 * of bleeding. The date of the last period is optional, and a date in the future is refused. Saving hands back the
 * profile and the date.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const next = () => userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByRole("button", { name: "Next" })).toBeDisabled();

    await pickOption(canvasElement, "How regular is your cycle?", "I don't know");
    await next();
    await expect(canvas.queryByRole("textbox", { name: "Usual" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));

    await pickOption(canvasElement, "How regular is your cycle?", "It varies a lot");
    await next();
    await expect(canvas.getAllByRole("textbox", { name: "Usual" })).toHaveLength(2);
    const cycleUsual = canvas.getAllByRole("textbox", { name: "Usual" })[0]!;
    await userEvent.click(canvas.getAllByRole("button", { name: "Increase Usual" })[0]!);
    await expect(cycleUsual).toHaveValue("29 days");
    await next();

    await pick(canvas, /Day/, "20");
    await pick(canvas, /Month/, "December");
    await pick(canvas, /Year/, "2026");
    await expect(canvas.getByText("That date has not happened yet")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
    await expect(args.onSave).not.toHaveBeenCalled();

    await pick(canvas, /Day/, "2");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    const [profile, start] = (args.onSave as ReturnType<typeof fn>).mock.calls[0] as [
      { regularity: string; cycle: { usual: number } },
      string,
    ];
    await expect(profile.regularity).toBe("varies");
    await expect(profile.cycle.usual).toBe(29);
    await expect(start).toBe("2026-12-02");
  },
};
