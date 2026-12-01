import { Skeleton } from "@workspace/ui/components/skeleton";

import { TableSkeleton } from "@/features/app-shell/page-states";

const DOCUMENT_ITEMS = [0, 1, 2, 3, 4];

export function CaseReviewSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Wczytywanie sprawy…</span>
      <div
        aria-hidden="true"
        className="flex flex-col gap-2 border-b border-border px-6 pt-6 pb-4"
      >
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-7 w-96 max-w-full" />
        <Skeleton className="h-3 w-64" />
      </div>
      <div
        aria-hidden="true"
        className="flex w-full max-w-360 flex-col gap-6 px-6 py-6 xl:flex-row"
      >
        <div className="flex w-full shrink-0 flex-col gap-2 xl:w-70">
          {DOCUMENT_ITEMS.map((item) => (
            <div key={item} className="flex flex-col gap-1.5 px-3 py-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-16 w-full max-w-180" />
          <TableSkeleton />
        </div>
      </div>
    </div>
  );
}
