import { Trans } from "@lingui/react/macro";
import { useId } from "react";

import { APP_NAME } from "../../../constants/brand.ts";
import { MIN_AGE } from "../constants/age.ts";

/** Shown after the age screen blocks a visitor. Kind and final: there is no way around it here. */
export function AgeBlocked() {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 surface">
      <p className="label-caps text-tertiary">{APP_NAME}</p>
      <h1 id={titleId} className="font-display text-display-md text-primary">
        <Trans>We cannot offer this app to you yet</Trans>
      </h1>
      <p className="text-md text-tertiary">
        <Trans>
          {APP_NAME} is for people aged {MIN_AGE} and over. Thank you for being honest with us. If
          you have questions about your body, a parent, a school nurse or a doctor is a good place
          to start.
        </Trans>
      </p>
    </section>
  );
}
