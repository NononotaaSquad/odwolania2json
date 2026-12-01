"use client";

import { useEffect } from "react";

import { PageContent } from "@/features/app-shell/page-content";
import { ErrorState } from "@/features/app-shell/page-states";

// Server Component errors reach this boundary serialized (and with a generic
// message in production), so only errors thrown on the client keep their
// ApiError identity. ErrorState shows the generic text for anything else.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContent>
      <ErrorState
        error={error}
        onRetry={() => {
          retry();
        }}
      />
    </PageContent>
  );
}
