import { useLingui } from "@lingui/react/macro";
import { Skeleton } from "@period/ui/components/skeleton";

type PeopleSkeletonProps = {
  /** Which part of the screen is loading. Each is about the size of the card that will replace it. */
  part: "shares" | "friends" | "shared-with-me";
};

/**
 * What the People screen shows while its cards are being read from the account: blocks the size of the cards to come,
 * so the screen does not jump when they arrive. The area is marked busy, with one word for it for a screen reader.
 */
export function PeopleSkeleton({ part }: PeopleSkeletonProps) {
  const { t } = useLingui();
  return (
    <div aria-busy="true" className="flex flex-col gap-3 surface">
      <p className="sr-only">{t`Loading`}</p>
      {part === "friends" ? (
        <>
          <Skeleton className="h-7 w-1/3" />
          <div className="flex gap-3">
            <Skeleton className="size-14" />
            <Skeleton className="size-14" />
            <Skeleton className="size-14" />
          </div>
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-1/2" />
        </>
      ) : part === "shared-with-me" ? (
        <>
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-full" />
            <Skeleton className="h-7 w-1/3" />
          </div>
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-10 w-full" />
        </>
      ) : (
        <>
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-6 w-3/5" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-full" />
        </>
      )}
    </div>
  );
}
