import { Skeleton } from "@workspace/ui/components/skeleton";

import { PageContent } from "@/features/app-shell/page-content";
import { TableSkeleton } from "@/features/app-shell/page-states";

export default function Loading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Ładowanie…</span>
      <div className="flex flex-col gap-2 border-b border-border px-6 pt-6 pb-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-3 w-96 max-w-full" />
      </div>
      <PageContent>
        <TableSkeleton />
      </PageContent>
    </div>
  );
}
