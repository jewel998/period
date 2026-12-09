import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { pickOption } from "../../../utils/pick-option.ts";
import { OnboardingFlow } from "./onboarding-flow.tsx";

const meta = {
  title: "Onboarding/OnboardingFlow",
  component: OnboardingFlow,
  args: { today: "2026-12-09", onFinish: fn(), onTooYoung: fn() },
  decorators: [
    (Story) => (
      <main className="mx-auto min-h-dvh max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof OnboardingFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

async function pick(canvas: ReturnType<typeof within>, field: RegExp, option: string) {
  await userEvent.click(canvas.getByRole("button", { name: field }));
  await userEvent.click(within(document.body).getByRole("option", { name: option }));
}

/**
 * About you, then your avatar. Continuing with nothing filled in shows an error on each field. A birthday
 * under 16 is refused and blocks. A valid answer moves on, the second step offers a built face or an
 * animal, and Done hands back the finished profile. Set `today` to see the dates move.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "About you" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByText("Enter the name you want people to see")).toBeVisible();
    await expect(canvas.getByText("Choose your full birthday")).toBeVisible();
    await expect(canvas.getByText("Choose one")).toBeVisible();

    await userEvent.type(canvas.getByRole("textbox", { name: "Your name" }), "  Asha ");
    await pick(canvas, /Day/, "20");
    await pick(canvas, /Month/, "December");
    await pick(canvas, /Year/, "2012");
    await pickOption(
      canvasElement,
      "Do you track a menstrual cycle?",
      "No, I only want to track mood",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(args.onTooYoung).toHaveBeenCalledTimes(1);

    await pick(canvas, /Year/, "1994");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(
      await canvas.findByRole("heading", { level: 1, name: "Choose your avatar" }),
    ).toHaveFocus();

    await userEvent.click(canvas.getByRole("radio", { name: "Pick an animal" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Panda" }));
    await userEvent.click(canvas.getByRole("button", { name: "Done" }));
    await expect(args.onFinish).toHaveBeenCalledWith({
      displayName: "Asha",
      birthday: "1994-12-20",
      tracksCycle: false,
      avatar: { class: "animal", character: "panda" },
    });
  },
};
