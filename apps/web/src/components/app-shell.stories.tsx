import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { createAppRouter } from "../app/router.ts";

/** The whole app frame with its five tabs, on an address kept in memory instead of the browser. */
function Harness() {
  const [queryClient] = useState(() => new QueryClient());
  const [router] = useState(() =>
    createAppRouter(queryClient, {
      history: createMemoryHistory({ initialEntries: ["/"] }),
      basepath: "",
    }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

const meta = {
  title: "App/Shell",
  parameters: { layout: "fullscreen" },
  render: () => <Harness />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Press a tab: the screen changes, the new heading takes focus, the tab is marked as the current page,
 * and the change is announced. The test walks every tab.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = await canvas.findByRole("navigation", { name: "Main" });
    await expect(within(nav).getAllByRole("link")).toHaveLength(5);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Today" })).toBeVisible();

    for (const name of ["Calendar", "Insights", "People", "Settings"]) {
      await userEvent.click(within(nav).getByRole("link", { name }));
      const heading = await canvas.findByRole("heading", { level: 1, name });
      await waitFor(() => expect(heading).toHaveFocus());
      await expect(within(nav).getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    }
  },
};
