import { cx } from "@period/components/utils/cx";
import type { ReactNode } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components";

export type SectionTab = {
  id: string;
  label: string;
  content: ReactNode;
};

type SectionTabsProps = {
  /** Names the set of tabs for a screen reader, for example "Settings sections". */
  label: string;
  tabs: readonly SectionTab[];
  /** The tab shown first. The first tab when left out. */
  defaultTab?: string;
};

/**
 * The curved feet of the open tab, one on each side. Each is a 12px square beside the tab whose background is a quarter
 * circle: nothing inside the curve, a one pixel line on it, and the page colour outside it, which hides the line under
 * the tab. `before` is the side the tab list starts on and `after` the other, so the feet follow the writing direction.
 * Tailwind reads class names as plain text, so each one is written out in full and nothing is put together.
 */
const FEET = [
  "before:absolute before:bottom-0 before:-start-3 before:size-3 before:content-['']",
  "before:[background:radial-gradient(circle_at_0_0,transparent_11px,var(--color-border-primary)_11px,var(--color-border-primary)_12px,var(--color-bg-secondary)_12px)]",
  "rtl:before:[background:radial-gradient(circle_at_100%_0,transparent_11px,var(--color-border-primary)_11px,var(--color-border-primary)_12px,var(--color-bg-secondary)_12px)]",
  "after:absolute after:bottom-0 after:-end-3 after:size-3 after:content-['']",
  "after:[background:radial-gradient(circle_at_100%_0,transparent_11px,var(--color-border-primary)_11px,var(--color-border-primary)_12px,var(--color-bg-secondary)_12px)]",
  "rtl:after:[background:radial-gradient(circle_at_0_0,transparent_11px,var(--color-border-primary)_11px,var(--color-border-primary)_12px,var(--color-bg-secondary)_12px)]",
  // The first and last tab have nothing outside them to curve into, so their outer side stays straight.
  "first:before:hidden last:after:hidden",
  // Forced colours replace backgrounds, so the curve would be lost and only the straight sides drawn.
  "forced-colors:before:hidden forced-colors:after:hidden",
].join(" ");

/**
 * Splits a long screen into a few named parts, one shown at a time. Arrow keys move between the tabs, the tab
 * names are always words, and only the open part is in the page, so a screen reader meets one part and not all
 * of them. For a screen that is long, this is easier to scan than one scroll.
 *
 * The tabs are drawn as folder tabs on a line. The open tab has an outline on its top and sides with rounded top
 * corners, the line breaks under it, and its lower corners curve out into the line. The others have only the line.
 */
export function SectionTabs({ label, tabs, defaultTab }: SectionTabsProps) {
  return (
    <Tabs defaultSelectedKey={defaultTab ?? tabs[0]?.id} className="flex flex-col gap-4">
      <TabList
        aria-label={label}
        className="grid auto-cols-fr grid-flow-col border-b border-primary"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            className={({ isSelected, isFocusVisible, isHovered }) =>
              cx(
                "relative grid min-h-11 cursor-pointer place-items-center rounded-t-xl border-x border-t border-transparent px-2 text-sm font-medium text-tertiary outline-brand transition duration-100 ease-linear",
                isHovered && !isSelected && "text-secondary",
                // The open tab sits one pixel over the line, so the line stops under it.
                isSelected && `z-10 -mb-px border-primary bg-secondary text-primary ${FEET}`,
                isFocusVisible && "z-20 outline-2 outline-offset-2",
              )
            }
          >
            {tab.label}
          </Tab>
        ))}
      </TabList>
      {tabs.map((tab) => (
        <TabPanel key={tab.id} id={tab.id} className="flex flex-col gap-4 outline-none">
          {tab.content}
        </TabPanel>
      ))}
    </Tabs>
  );
}
