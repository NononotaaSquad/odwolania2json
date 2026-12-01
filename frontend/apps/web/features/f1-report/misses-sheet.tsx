"use client";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { CircleCheck, XIcon } from "lucide-react";

import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { useListMisses } from "@/lib/api/generated/f-1-report-controller/f-1-report-controller";
import type { MissResponse } from "@/lib/api/generated/model";

import { formatFieldLabel } from "./f1-format";
import type { MissesTarget } from "./misses";
import {
  filterMissesForField,
  formatQuotedValue,
  missKindLabel,
  missMarkerLabel,
  missMarkerTone,
  missesSheetTitle,
} from "./misses";

export function MissesSheet({
  target,
  open,
  onOpenChange,
}: {
  target: MissesTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-140"
      >
        {target !== null ? <MissesSheetBody target={target} /> : null}
        <SheetClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-3 right-3"
            />
          }
        >
          <XIcon aria-hidden="true" />
          <span className="sr-only">Zamknij</span>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

function MissesSheetBody({ target }: { target: MissesTarget }) {
  const missesQuery = useListMisses(target.f1ReportId, {
    documentClassId: target.documentClassId,
    fieldName: target.fieldName,
  });
  const fieldLabel = formatFieldLabel(target.fieldName, target.dataClassName);

  return (
    <>
      <SheetHeader className="border-b border-border p-6 pr-12">
        <SheetTitle className="text-xl font-semibold text-primary">
          {missesSheetTitle(fieldLabel, target.documentClassName)}
        </SheetTitle>
        <SheetDescription>
          {target.versionLabel !== null
            ? `Wersja klasy ${target.versionLabel}. Wartości z eksportów JSON porównane z oczekiwanym modelem JSON.`
            : "Wartości z eksportów JSON porównane z oczekiwanym modelem JSON."}
        </SheetDescription>
      </SheetHeader>
      <div className="flex-1 overflow-y-auto p-6">
        {missesQuery.isPending ? (
          <TableSkeleton />
        ) : missesQuery.isError ? (
          <ErrorState
            error={missesQuery.error}
            onRetry={() => void missesQuery.refetch()}
          />
        ) : (
          <MissesTable
            misses={filterMissesForField(
              missesQuery.data.data,
              target.dataClassName
            )}
          />
        )}
      </div>
    </>
  );
}

function MissesTable({ misses }: { misses: readonly MissResponse[] }) {
  if (misses.length === 0) {
    return (
      <EmptyState
        icon={CircleCheck}
        message="Brak rozbieżności dla tego pola."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted hover:bg-muted">
          <TableHead className="text-xs font-semibold whitespace-normal">
            Dokument zbioru treningowego
          </TableHead>
          <TableHead className="text-xs font-semibold">Rodzaj</TableHead>
          <TableHead className="text-xs font-semibold">Nasza wartość</TableHead>
          <TableHead className="text-xs font-semibold whitespace-normal">
            Oczekiwana wartość
          </TableHead>
          <TableHead className="text-xs font-semibold">
            Cytat źródłowy
          </TableHead>
          <TableHead className="text-xs font-semibold">Znacznik</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {misses.map((miss, index) => {
          const markerLabel = missMarkerLabel(miss.marker);
          const markerTone = missMarkerTone(miss.marker);
          return (
            <TableRow
              key={`${miss.trainingSetDocumentName}-${String(index)}`}
              className="align-top hover:bg-accent"
            >
              <TableCell className="min-w-32 align-top break-words whitespace-normal">
                {miss.trainingSetDocumentName}
              </TableCell>
              <TableCell className="align-top whitespace-normal">
                {missKindLabel(miss.kind)}
              </TableCell>
              <TableCell className="min-w-28 align-top font-semibold whitespace-normal">
                {formatQuotedValue(miss.ourValue)}
              </TableCell>
              <TableCell className="min-w-28 align-top whitespace-normal">
                {formatQuotedValue(miss.expectedValue)}
              </TableCell>
              <TableCell className="min-w-40 align-top whitespace-normal">
                {miss.sourceQuote !== null &&
                miss.sourceQuote !== undefined &&
                miss.sourceQuote.trim() !== "" ? (
                  <blockquote className="line-clamp-3 border-l-2 border-border bg-muted px-2 py-1">
                    {formatQuotedValue(miss.sourceQuote)}
                  </blockquote>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="align-top">
                {markerLabel !== null ? (
                  <Badge
                    variant={
                      markerTone === "destructive" ? "destructive" : "outline"
                    }
                    className={cn(
                      markerTone === "warning" &&
                        "border-transparent bg-warning-muted text-warning"
                    )}
                  >
                    {markerLabel}
                  </Badge>
                ) : null}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
