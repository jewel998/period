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
 * Splits a long screen into a few named parts, one shown at a time. Arrow keys move between the tabs, the tab
 * names are always words, and only the open part is in the page, so a screen reader meets one part and not all
 * of them. For a screen that is long, this is easier to scan than one scroll.
 */
export function SectionTabs({ label, tabs, defaultTab }: SectionTabsProps) {
  return (
    <Tabs defaultSelectedKey={defaultTab ?? tabs[0]?.id} className="flex flex-col gap-4">
      <TabList
        aria-label={label}
        className="grid auto-cols-fr grid-flow-col rounded-xl bg-secondary p-0.5"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            className={({ isSelected, isFocusVisible }) =>
              cx(
                "relative grid min-h-11 cursor-pointer place-items-center rounded-[10px] px-2 text-sm font-medium text-tertiary outline-brand transition duration-100 ease-linear",
                isSelected && "bg-brand-solid text-white",
                isFocusVisible && "z-10 outline-2 outline-offset-2",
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
