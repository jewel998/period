import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { AddFriendForm } from "./add-friend-form.tsx";

const meta = {
  title: "People/AddFriendForm",
  component: AddFriendForm,
  args: {
    appLink: "https://jewel998.github.io/period/",
    onSend: fn((_email: string): Promise<string | null> => Promise.resolve(null)),
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof AddFriendForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An address, then the request. Nothing is emailed, so she is offered the app's address to pass on. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "Ben@Example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(args.onSend).toHaveBeenCalledWith("Ben@Example.com");
    await expect(
      await canvas.findByText(/ben@example.com sees it when they next sign in/),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Copy the app address" })).toBeVisible();
  },
};

export const Variants: Story = {
  args: { onSend: fn((_email: string) => Promise.resolve("You already asked this person.")) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "not an address");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(
      await canvas.findByText("Type the full address of their Google account."),
    ).toBeVisible();
    await userEvent.clear(canvas.getByLabelText("Their Google email address"));
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "ben@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(await canvas.findByText("You already asked this person.")).toBeVisible();
  },
};
