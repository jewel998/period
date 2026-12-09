import { Trans } from "@lingui/react/macro";
import { Link } from "@tanstack/react-router";

import { PageHeading } from "./page-heading.tsx";

/** Shown for an address the app does not have. */
export function NotFound() {
  return (
    <>
      <PageHeading>
        <Trans>That page is not here</Trans>
      </PageHeading>
      <p className="text-md text-tertiary">
        <Trans>The address may be old, or mistyped.</Trans>
      </p>
      <Link to="/" className="text-md font-semibold text-brand-primary underline">
        <Trans>Back to Today</Trans>
      </Link>
    </>
  );
}
