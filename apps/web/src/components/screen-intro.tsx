import type { ReactNode } from "react";

import { PageHeading } from "./page-heading.tsx";

type ScreenIntroProps = {
  title: ReactNode;
  /** One sentence on what this screen will hold. */
  children: ReactNode;
};

/** The top of a screen: the focusable title and a short line under it. */
export function ScreenIntro({ title, children }: ScreenIntroProps) {
  return (
    <header className="flex flex-col gap-2">
      <PageHeading>{title}</PageHeading>
      <p className="text-md text-tertiary">{children}</p>
    </header>
  );
}
