import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ProfileSection } from "./profile-section.tsx";

const meta = {
  title: "Settings/ProfileSection",
  component: ProfileSection,
  args: {
    profile: {
      displayName: "Sam",
      avatar: { class: "human", traits: defaultHumanTraits("female") },
      birthday: "1999-04-02",
      tracksCycle: true,
    },
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof ProfileSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Rename (Save name is off until the name changes, and an empty name is refused), turn cycle tracking off, and
 * change the avatar in a sheet. Every change goes up through one callback with the whole profile.
 */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Save name" })).toBeDisabled();

    const name = canvas.getByRole("textbox", { name: "Name" });
    await userEvent.clear(name);
    await userEvent.click(canvas.getByRole("button", { name: "Save name" }));
    await expect(await canvas.findByText("Enter the name you want people to see")).toBeVisible();
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.type(name, "  Sammy ");
    await userEvent.click(canvas.getByRole("button", { name: "Save name" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ displayName: "Sammy" }),
    );

    await userEvent.click(canvas.getByRole("checkbox", { name: "I track a menstrual cycle" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ tracksCycle: false }),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Change avatar" }));
    const sheet = within(document.body);
    await waitFor(() => expect(sheet.getByRole("dialog", { name: "Change avatar" })).toBeVisible());
    await userEvent.click(sheet.getByRole("radio", { name: "Pick an animal" }));
    await userEvent.click(sheet.getByRole("radio", { name: "Owl" }));
    await userEvent.click(sheet.getByRole("button", { name: "Done" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ avatar: { class: "animal", character: "owl" } }),
    );
  },
};
