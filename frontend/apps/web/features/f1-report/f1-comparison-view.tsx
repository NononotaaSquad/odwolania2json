"use client";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import type { ChartConfig } from "@workspace/ui/components/chart";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from "@workspace/ui/components/chart";
import { Skeleton } from "@workspace/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { GitCompareArrows, ListX } from "lucide-react";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { PageContent, PageSection } from "@/features/app-shell/page-content";
import type { BreadcrumbEntry } from "@/features/app-shell/page-header";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import {
  useCompareF1Reports,
  useGetF1Report,
} from "@/lib/api/generated/f-1-report-controller/f-1-report-controller";
import type {
  CompareF1ReportsParams,
  F1ReportComparisonResponse,
  FieldF1ComparisonResponse,
} from "@/lib/api/generated/model";

import { AnimatedF1 } from "./animated-f1";
import {
  chartHeight,
  comparisonMeta,
  deltaTone,
  f1Delta,
  sortFieldsByChange,
  toChartRows,
} from "./f1-comparison";
import {
  formatClassVersion,
  formatF1,
  formatF1Delta,
  formatFieldLabel,
} from "./f1-format";
import type { MissesTarget } from "./misses";
import { MissesSheet } from "./misses-sheet";
import { useMissesSheet } from "./use-misses-sheet";

const BREADCRUMBS: readonly BreadcrumbEntry[] = [
  { label: "Raporty F1", href: "/f1-reports" },
  { label: "Porównanie" },
];

const TICKS = [0, 0.25, 0.5, 0.75, 1];

export function F1ComparisonView({
  params,
}: {
  params: CompareF1ReportsParams | null;
}) {
  if (params === null) {
    return (
      <>
        <PageHeader title="Porównanie wersji" breadcrumbs={BREADCRUMBS} />
        <PageContent>
          <EmptyState
            icon={GitCompareArrows}
            message="Nie wybrano raportów do porównania. Zaznacz dwa raporty tej samej klasy dokumentu na liście raportów F1."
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
        </PageContent>
      </>
    );
  }
  return <F1ComparisonContent params={params} />;
}

function F1ComparisonContent({ params }: { params: CompareF1ReportsParams }) {
  const comparisonQuery = useCompareF1Reports(params);
  // The comparison carries no run dates; the two reports do.
  const firstReportQuery = useGetF1Report(params.firstF1ReportId);
  const secondReportQuery = useGetF1Report(params.secondF1ReportId);
  const missesSheet = useMissesSheet();
  const comparison = comparisonQuery.data?.data;

  return (
    <>
      <PageHeader
        title={
          comparison !== undefined
            ? `Porównanie wersji: ${comparison.documentClassName}`
            : "Porównanie wersji"
        }
        breadcrumbs={BREADCRUMBS}
        meta={
          comparison !== undefined
            ? comparisonMeta(
                {
                  classVersion: comparison.first.classVersion,
                  ranAt: firstReportQuery.data?.data.ranAt,
                },
                {
                  classVersion: comparison.second.classVersion,
                  ranAt: secondReportQuery.data?.data.ranAt,
                }
              )
            : undefined
        }
      />
      <PageContent>
        {comparisonQuery.isPending ? (
          <ComparisonSkeleton />
        ) : comparisonQuery.isError ? (
          <ErrorState
            error={comparisonQuery.error}
            onRetry={() => void comparisonQuery.refetch()}
          />
        ) : (
          <ComparisonBody
            comparison={comparisonQuery.data.data}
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

function ComparisonSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="flex gap-8 border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-9 w-20" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
      <TableSkeleton />
    </div>
  );
}

function ComparisonBody({
  comparison,
  onShowMisses,
}: {
  comparison: F1ReportComparisonResponse;
  onShowMisses: (target: MissesTarget) => void;
}) {
  const { first, second } = comparison;
  const firstLabel = formatClassVersion(first.classVersion);
  const secondLabel = formatClassVersion(second.classVersion);
  const classDelta = f1Delta(first.f1, second.f1);
  const fields = sortFieldsByChange(comparison.fields);

  const showMisses = (
    field: FieldF1ComparisonResponse,
    f1ReportId: string,
    versionLabel: string
  ) => {
    onShowMisses({
      f1ReportId,
      documentClassId: comparison.documentClassId,
      documentClassName: comparison.documentClassName,
      fieldName: field.fieldName,
      dataClassName: field.dataClassName ?? null,
      versionLabel,
    });
  };

  return (
    <>
      <section
        aria-label="F1 klasy dokumentu"
        className="flex items-stretch border-b border-border pb-6"
      >
        <div className="flex flex-col gap-1 pr-8">
          <span className="text-xs text-muted-foreground">
            F1 · {firstLabel}
          </span>
          <span className="text-3xl font-bold text-muted-foreground tabular-nums">
            {formatF1(first.f1)}
          </span>
        </div>
        <div aria-hidden="true" className="w-px bg-border" />
        <div className="flex flex-col gap-1 pl-8">
          <span className="text-xs text-muted-foreground">
            F1 · {secondLabel}
          </span>
          <div className="flex items-center gap-3">
            <AnimatedF1
              from={first.f1}
              to={second.f1}
              durationMs={800}
              className="text-3xl font-bold text-foreground"
            />
            <DeltaBadge delta={classDelta} />
          </div>
        </div>
      </section>

      <PageSection title="Pola">
        {fields.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Klasa dokumentu nie ma pól do porównania.
          </p>
        ) : (
          <Table className="max-w-240">
            <TableHeader>
              <TableRow className="bg-muted hover:bg-muted">
                <TableHead className="text-xs font-semibold">Pole</TableHead>
                <TableHead className="w-20 text-right text-xs font-semibold">
                  {firstLabel}
                </TableHead>
                <TableHead className="w-20 text-right text-xs font-semibold">
                  {secondLabel}
                </TableHead>
                <TableHead className="w-24 text-right text-xs font-semibold">
                  Zmiana
                </TableHead>
                <TableHead>
                  <span className="sr-only">Akcje</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((field) => {
                const label = formatFieldLabel(
                  field.fieldName,
                  field.dataClassName
                );
                const delta = f1Delta(field.firstF1, field.secondF1);
                const tone = deltaTone(delta);
                const firstF1 = field.firstF1 ?? null;
                const secondF1 = field.secondF1 ?? null;
                return (
                  <TableRow
                    key={`${field.dataClassName ?? ""}:${field.fieldName}`}
                    className="h-10 hover:bg-accent"
                  >
                    <TableCell>{label}</TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">
                      {formatF1(firstF1)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {firstF1 !== null && secondF1 !== null ? (
                        <AnimatedF1
                          from={firstF1}
                          to={secondF1}
                          durationMs={600}
                        />
                      ) : (
                        formatF1(secondF1)
                      )}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-semibold tabular-nums",
                        tone === "gain" && "text-success",
                        tone === "loss" && "text-destructive"
                      )}
                    >
                      {formatF1Delta(delta)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Rozbieżności ${firstLabel}: ${label}`}
                          onClick={() => {
                            showMisses(field, first.f1ReportId, firstLabel);
                          }}
                        >
                          <ListX aria-hidden="true" />
                          Rozbieżności {firstLabel}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Rozbieżności ${secondLabel}: ${label}`}
                          onClick={() => {
                            showMisses(field, second.f1ReportId, secondLabel);
                          }}
                        >
                          <ListX aria-hidden="true" />
                          Rozbieżności {secondLabel}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </PageSection>

      {fields.length > 0 ? (
        <PageSection title="F1 pól według wersji">
          <ComparisonChart
            fields={fields}
            firstLabel={firstLabel}
            secondLabel={secondLabel}
          />
        </PageSection>
      ) : null}
    </>
  );
}

function DeltaBadge({ delta }: { delta: number | null }) {
  const tone = deltaTone(delta);
  return (
    <Badge
      variant={tone === "loss" ? "destructive" : "outline"}
      className={cn(
        "tabular-nums",
        tone === "gain" && "border-transparent bg-success-muted text-success"
      )}
    >
      {formatF1Delta(delta)}
    </Badge>
  );
}

function ComparisonChart({
  fields,
  firstLabel,
  secondLabel,
}: {
  fields: readonly FieldF1ComparisonResponse[];
  firstLabel: string;
  secondLabel: string;
}) {
  const reduceMotion = useReducedMotion();
  const rows = toChartRows(fields);
  const chartConfig = {
    first: { label: firstLabel, color: "var(--chart-2)" },
    second: { label: secondLabel, color: "var(--chart-1)" },
  } satisfies ChartConfig;

  return (
    <ChartContainer
      config={chartConfig}
      role="img"
      aria-label={`Wykres F1 pól dla ${firstLabel} i ${secondLabel}. Wartości są w tabeli powyżej.`}
      className="aspect-auto w-full max-w-240"
      style={{ height: chartHeight(rows.length) }}
    >
      <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 1]}
          ticks={TICKS}
          tickFormatter={(value: number) => formatF1(value)}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={200}
          tickLine={false}
          axisLine={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar
          dataKey="first"
          fill="var(--color-first)"
          radius={2}
          isAnimationActive={reduceMotion !== true}
          animationDuration={400}
        />
        <Bar
          dataKey="second"
          fill="var(--color-second)"
          radius={2}
          isAnimationActive={reduceMotion !== true}
          animationDuration={400}
        />
      </BarChart>
    </ChartContainer>
  );
}
