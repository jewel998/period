import { useLingui } from "@lingui/react/macro";
import { Skeleton } from "@period/ui/components/skeleton";

/**
 * What a screen shows while its code is being fetched: the title, the line under it and two cards, about the size they
 * will be, so the tab bar and the page do not move when the screen arrives.
 */
export function ScreenSkeleton() {
  const { t } = useLingui();
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <p className="sr-only">{t`Loading`}</p>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-1/2" />
        <Skeleton className="h-5 w-3/4" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}
