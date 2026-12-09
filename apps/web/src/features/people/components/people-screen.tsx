import { Trans, useLingui } from "@lingui/react/macro";
import { FriendStrip } from "@period/ui/components/friend-strip";
import { Surface } from "@period/ui/components/surface";
import { useState } from "react";

import { ScreenIntro } from "../../../components/screen-intro.tsx";

/** People: partners, guardians and friends. The lists come with sharing and friends. */
export function PeopleScreen() {
  const { t } = useLingui();
  // The strip needs the time to decide who is online. With no friends yet it never matters.
  const [nowMs] = useState(() => Date.now());
  return (
    <>
      <ScreenIntro title={<Trans>People</Trans>}>
        <Trans>Partners, guardians and friends will appear here.</Trans>
      </ScreenIntro>
      <Surface aria-label={t`Friends`} className="flex flex-col gap-3">
        <FriendStrip friends={[]} nowMs={nowMs} />
        <p className="text-sm text-tertiary">
          <Trans>
            No friends yet. You choose who can see anything, and you can stop at any time.
          </Trans>
        </p>
      </Surface>
    </>
  );
}
