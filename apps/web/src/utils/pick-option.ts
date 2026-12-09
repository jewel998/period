import { userEvent, within } from "storybook/test";

const escape = (text: string) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * For stories and their tests: opens a drop-down by its label (its name is the chosen value followed by the label) and picks one of its options. The list is drawn on the
 * page, outside the story, so the option is looked for there.
 */
export async function pickOption(root: HTMLElement, field: string, option: string) {
  await userEvent.click(
    within(root).getByRole("button", { name: new RegExp(`${escape(field)}$`) }),
  );
  await userEvent.click(await within(document.body).findByRole("option", { name: option }));
}
