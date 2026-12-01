"use client";

import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { ChartColumn, GitCompareArrows, Loader2, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PageContent } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { toUserMessage } from "@/lib/api/client";
import {
  useGetF1Report,
  useListF1Reports,
} from "@/lib/api/generated/f-1-report-controller/f-1-report-controller";
import type { F1ReportSummaryResponse } from "@/lib/api/generated/model";

import { formatDateTime, formatReportScope } from "./f1-format";
import {
  buildComparisonQuery,
  comparisonCandidate,
  selectionHint,
  sortReportsNewestFirst,
  toggleSelection,
} from "./f1-report-list";
import { RunF1ReportDialog } from "./run-f1-report-dialog";

export function F1ReportsView() {
  const reportsQuery = useListF1Reports();
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [runDialogOpen, setRunDialogOpen] = useState(false);

  const reports = reportsQuery.data
    ? sortReportsNewestFirst(reportsQuery.data.data)
    : [];
  const candidate = comparisonCandidate(reports, selectedIds);
  // The list has no class id; the older run's detail carries it.
  const olderReportQuery = useGetF1Report(candidate?.first.id ?? "", {
    query: { enabled: candidate !== null },
  });
  const documentClassId =
    candidate !== null
      ? (olderReportQuery.data?.data.chosenDocumentClassId ?? null)
      : null;

  const openRunDialog = () => {
    setRunDialogOpen(true);
  };

  const compareButton =
    candidate !== null && documentClassId !== null ? (
      <Button
        nativeButton={false}
        render={
          <Link
            href={`/f1-reports/comparison?${buildComparisonQuery({
              firstF1ReportId: candidate.first.id,
              secondF1ReportId: candidate.second.id,
              documentClassId,
            })}`}
          />
        }
      >
        <GitCompareArrows aria-hidden="true" />
        Porównaj zaznaczone
      </Button>
    ) : (
      <Button disabled>
        {candidate !== null && olderReportQuery.isFetching ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <GitCompareArrows aria-hidden="true" />
        )}
        Porównaj zaznaczone
      </Button>
    );

  return (
    <>
      <PageHeader
        title="Raporty F1"
        meta="Porównanie eksportów JSON z oczekiwanym modelem JSON na zbiorze treningowym. Korekty nie są uwzględniane."
        actions={
          <>
            {compareButton}
            <Button variant="outline" onClick={openRunDialog}>
              <Play aria-hidden="true" />
              Uruchom raport F1
            </Button>
          </>
        }
      />
      <PageContent>
        {reportsQuery.isPending ? (
          <TableSkeleton />
        ) : reportsQuery.isError ? (
          <ErrorState
            error={reportsQuery.error}
            onRetry={() => void reportsQuery.refetch()}
          />
        ) : reports.length === 0 ? (
          <EmptyState
            icon={ChartColumn}
            message="Brak raportów F1. Uruchom raport, aby zmierzyć jakość ekstrakcji na zbiorze treningowym."
            action={
              <Button variant="outline" onClick={openRunDialog}>
                <Play aria-hidden="true" />
                Uruchom raport F1
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {selectionHint(reports, selectedIds)}
            </p>
            {candidate !== null && olderReportQuery.isError ? (
              <p className="text-sm text-destructive">
                {toUserMessage(olderReportQuery.error)}
              </p>
            ) : null}
            <ReportsTable
              reports={reports}
              selectedIds={selectedIds}
              onToggle={(id) => {
                setSelectedIds((ids) => toggleSelection(ids, id));
              }}
            />
          </div>
        )}
      </PageContent>
      <RunF1ReportDialog open={runDialogOpen} onOpenChange={setRunDialogOpen} />
    </>
  );
}

function ReportsTable({
  reports,
  selectedIds,
  onToggle,
}: {
  reports: readonly F1ReportSummaryResponse[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
}) {
  const router = useRouter();

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted hover:bg-muted">
          <TableHead className="w-12 border-l-3 border-l-transparent">
            <span className="sr-only">Zaznaczenie</span>
          </TableHead>
          <TableHead className="text-xs font-semibold">
            Data uruchomienia
          </TableHead>
          <TableHead className="text-xs font-semibold">Zakres</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reports.map((report) => {
          const selected = selectedIds.includes(report.id);
          const ranAt = formatDateTime(report.ranAt);
          return (
            <TableRow
              key={report.id}
              className={cn(
                "h-10 cursor-pointer hover:bg-accent",
                selected && "bg-accent"
              )}
              onClick={() => {
                router.push(`/f1-reports/${report.id}`);
              }}
            >
              <TableCell
                className={cn(
                  "border-l-3",
                  selected ? "border-l-primary" : "border-l-transparent"
                )}
                onClick={(event) => {
                  event.stopPropagation();
                }}
              >
                <Checkbox
                  checked={selected}
                  onCheckedChange={() => {
                    onToggle(report.id);
                  }}
                  aria-label={`Zaznacz raport z ${ranAt}`}
                />
              </TableCell>
              <TableCell className="tabular-nums">
                <Link
                  href={`/f1-reports/${report.id}`}
                  className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                >
                  {ranAt}
                </Link>
              </TableCell>
              <TableCell>
                {formatReportScope(
                  report.chosenDocumentClassName,
                  report.chosenClassVersion
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
