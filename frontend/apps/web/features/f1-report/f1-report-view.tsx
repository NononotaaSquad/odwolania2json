"use client";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { ChartColumn, ListX } from "lucide-react";
import Link from "next/link";

import { PageContent } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { useGetF1Report } from "@/lib/api/generated/f-1-report-controller/f-1-report-controller";
import type {
  DocumentClassF1Response,
  F1ReportResponse,
} from "@/lib/api/generated/model";

import { F1Meter } from "./f1-meter";
import {
  EMPTY_VALUE,
  formatClassVersion,
  formatDateTime,
  formatF1,
  formatFieldLabel,
  formatReportScope,
} from "./f1-format";
import type { MissesTarget } from "./misses";
import { MissesSheet } from "./misses-sheet";
import { useMissesSheet } from "./use-misses-sheet";

export function F1ReportView({ f1ReportId }: { f1ReportId: string }) {
  const reportQuery = useGetF1Report(f1ReportId);
  const missesSheet = useMissesSheet();
  const report = reportQuery.data?.data;
  const ranAt = report !== undefined ? formatDateTime(report.ranAt) : null;

  return (
    <>
      <PageHeader
        title={ranAt !== null ? `Raport F1 z ${ranAt}` : "Raport F1"}
        breadcrumbs={[
          { label: "Raporty F1", href: "/f1-reports" },
          { label: ranAt !== null ? `Raport z ${ranAt}` : "Raport" },
        ]}
        meta={
          report !== undefined
            ? `Zakres: ${formatReportScope(report.chosenDocumentClassName, report.chosenClassVersion)}. Korekty nie są uwzględniane.`
            : undefined
        }
      />
      <PageContent>
        {reportQuery.isPending ? (
          <TableSkeleton />
        ) : reportQuery.isError ? (
          <ErrorState
            error={reportQuery.error}
            onRetry={() => void reportQuery.refetch()}
          />
        ) : reportQuery.data.data.documentClasses.length === 0 ? (
          <EmptyState
            icon={ChartColumn}
            message="Raport nie obejmuje żadnej klasy dokumentu. Uruchom nowy raport F1 na liście raportów."
            action={
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/f1-reports" />}
              >
                Raporty F1
              </Button>
            }
          />
        ) : (
          <ReportTable
            report={reportQuery.data.data}
            onShowMisses={missesSheet.show}
          />
        )}
      </PageContent>
      <MissesSheet
        target={missesSheet.target}
        open={missesSheet.open}
        onOpenChange={missesSheet.setOpen}
      />
    </>
  );
}

function ReportTable({
  report,
  onShowMisses,
}: {
  report: F1ReportResponse;
  onShowMisses: (target: MissesTarget) => void;
}) {
  return (
    <Table className="max-w-240">
      <TableHeader>
        <TableRow className="bg-muted hover:bg-muted">
          <TableHead className="text-xs font-semibold">
            Klasa dokumentu i pole
          </TableHead>
          <TableHead className="w-24 text-right text-xs font-semibold">
            F1
          </TableHead>
          <TableHead className="w-40">
            <span className="sr-only">Wskaźnik F1</span>
          </TableHead>
          <TableHead className="w-40">
            <span className="sr-only">Akcje</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      {report.documentClasses.map((documentClass) => (
        <DocumentClassRows
          key={documentClass.documentClassId}
          f1ReportId={report.id}
          documentClass={documentClass}
          onShowMisses={onShowMisses}
        />
      ))}
    </Table>
  );
}

function DocumentClassRows({
  f1ReportId,
  documentClass,
  onShowMisses,
}: {
  f1ReportId: string;
  documentClass: DocumentClassF1Response;
  onShowMisses: (target: MissesTarget) => void;
}) {
  const versionLabel = formatClassVersion(documentClass.classVersion);

  return (
    <TableBody className="border-b border-border">
      <TableRow className="h-10 hover:bg-transparent">
        <TableCell className="font-semibold">
          <span className="flex items-center gap-2">
            {documentClass.documentClassName}
            <Badge variant="outline" className="tabular-nums">
              {versionLabel}
            </Badge>
          </span>
        </TableCell>
        <TableCell className="text-right font-semibold tabular-nums">
          {documentClass.noExpectedData
            ? EMPTY_VALUE
            : formatF1(documentClass.f1)}
        </TableCell>
        <TableCell>
          {documentClass.noExpectedData ? null : (
            <F1Meter value={documentClass.f1} />
          )}
        </TableCell>
        <TableCell />
      </TableRow>
      {documentClass.noExpectedData ? (
        <TableRow className="hover:bg-transparent">
          <TableCell
            colSpan={4}
            className="pl-8 whitespace-normal text-muted-foreground"
          >
            Zbiór treningowy nie zawiera oczekiwanego JSON dla tej klasy; F1 nie
            jest liczone.
          </TableCell>
        </TableRow>
      ) : (
        documentClass.fields.map((field) => {
          const label = formatFieldLabel(field.fieldName, field.dataClassName);
          return (
            <TableRow
              key={`${field.dataClassName ?? ""}:${field.fieldName}`}
              className="h-10 hover:bg-accent"
            >
              <TableCell className="pl-8">{label}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatF1(field.f1)}
              </TableCell>
              <TableCell>
                <F1Meter value={field.f1} />
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Rozbieżności: ${label}`}
                  onClick={() => {
                    onShowMisses({
                      f1ReportId,
                      documentClassId: documentClass.documentClassId,
                      documentClassName: documentClass.documentClassName,
                      fieldName: field.fieldName,
                      dataClassName: field.dataClassName ?? null,
                      versionLabel,
                    });
                  }}
                >
                  <ListX aria-hidden="true" />
                  Rozbieżności
                </Button>
              </TableCell>
            </TableRow>
          );
        })
      )}
    </TableBody>
  );
}
