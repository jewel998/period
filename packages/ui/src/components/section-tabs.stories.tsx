import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { SectionTabs } from "./section-tabs.tsx";

const meta = {
  title: "UI/SectionTabs",
  component: SectionTabs,
  args: {
    label: "Example sections",
    tabs: [
      { id: "you", label: "You", content: <p>About you.</p> },
      { id: "cycle", label: "Cycle", content: <p>About your cycle.</p> },
      { id: "look", label: "Look", content: <p>How it looks.</p> },
      { id: "data", label: "Data", content: <p>Your data.</p> },
    ],
  },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-md p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof SectionTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One part at a time. Arrow keys move between the tabs, and only the open part is in the page. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("About you.")).toBeVisible();
    await expect(canvas.queryByText("About your cycle.")).toBeNull();

    canvas.getByRole("tab", { name: "You" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Cycle" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByText("About your cycle.")).toBeVisible();
    await expect(canvas.queryByText("About you.")).toBeNull();

    await userEvent.click(canvas.getByRole("tab", { name: "Data" }));
    await expect(canvas.getByText("Your data.")).toBeVisible();
  },
};
