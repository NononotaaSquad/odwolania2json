import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { LoaderCircle, Play, TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

import { ErrorState } from "@/features/app-shell/page-states";
import { useTrialDocumentClass } from "@/lib/api/generated/document-class-controller/document-class-controller";
import type { TrialDocumentClassRequest } from "@/lib/api/generated/model";

import { formatChangedValues, formatPageRange } from "./document-class-format";
import { TrialEvidence } from "./trial-evidence";
import type { TrialComparison, TrialRuns } from "./trial-diff";
import {
  diffTrialResults,
  formatExtractedValueLabel,
  isRequiredEmpty,
  NO_TRIAL_RUNS,
  nextTrialRuns,
  normalizeValue,
  trialFileKey,
} from "./trial-diff";
import { getTrialSample } from "./trial-sample-store";

export function ClassTrialPanel({
  documentClassId,
  configuration,
  requiredNames,
}: {
  documentClassId: string;
  configuration: TrialDocumentClassRequest;
  requiredNames: ReadonlySet<string>;
}) {
  const headingId = useId();
  const fileInputId = useId();
  const [file, setFile] = useState<File | null>(() =>
    getTrialSample(documentClassId)
  );
  const [runs, setRuns] = useState<TrialRuns>(NO_TRIAL_RUNS);
  const trialMutation = useTrialDocumentClass();

  function runTrial() {
    if (file === null) return;
    const fileKey = trialFileKey(file);
    trialMutation.mutate(
      { id: documentClassId, data: { file, configuration } },
      {
        onSuccess: (response) => {
          setRuns((current) =>
            nextTrialRuns(current, { fileKey, result: response.data })
          );
        },
      }
    );
  }

  const comparison =
    runs.latest === null
      ? null
      : diffTrialResults(runs.previous?.result ?? null, runs.latest.result);

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      <h2 id={headingId} className="text-xl font-semibold text-primary">
        Próba klasy
      </h2>
      <div className="flex flex-col gap-2">
        <Label htmlFor={fileInputId}>Plik próbny PDF</Label>
        <Input
          id={fileInputId}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => {
            setFile(event.currentTarget.files?.[0] ?? null);
          }}
        />
        {file !== null ? (
          <p className="text-xs text-muted-foreground">
            Wybrany plik: {file.name}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col items-start gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={file === null || trialMutation.isPending}
          onClick={runTrial}
        >
          {trialMutation.isPending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <Play aria-hidden="true" />
          )}
          Uruchom próbę
        </Button>
        <p className="text-xs text-muted-foreground">
          Próba nie tworzy sprawy, dokumentu ani wersji klasy.
        </p>
      </div>
      <div aria-live="polite" className="flex flex-col gap-4">
        {trialMutation.isPending ? (
          <TrialSkeleton />
        ) : trialMutation.isError ? (
          <ErrorState
            error={trialMutation.error}
            onRetry={runTrial}
            className="max-w-none"
          />
        ) : comparison === null ? (
          <p className="text-sm text-muted-foreground">
            Wybierz plik PDF i uruchom próbę, aby zobaczyć klasyfikację i
            wartości odczytane według bieżącej, także niezapisanej konfiguracji.
          </p>
        ) : (
          <TrialResult comparison={comparison} requiredNames={requiredNames} />
        )}
      </div>
    </section>
  );
}

function TrialSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">Trwa próba…</p>
      {[0, 1].map((block) => (
        <div
          key={block}
          aria-hidden="true"
          className="flex flex-col gap-3 border-t border-border pt-4"
        >
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

function TrialResult({
  comparison,
  requiredNames,
}: {
  comparison: TrialComparison;
  requiredNames: ReadonlySet<string>;
}) {
  const reduceMotion = useReducedMotion() ?? false;

  if (comparison.ranges.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Próba nie wyodrębniła z pliku żadnego dokumentu.
      </p>
    );
  }

  return (
    <>
      {comparison.comparedWithPrevious ? (
        <p className="text-sm font-semibold text-primary">
          {formatChangedValues(comparison.changedCount)}
        </p>
      ) : null}
      {comparison.ranges.map((range, index) => {
        const { pageRange } = range;
        return (
          <motion.article
            key={`${range.key}-${String(index)}`}
            initial={reduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.15,
              delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.1),
              ease: "easeOut",
            }}
            className="flex flex-col gap-3 border-t border-border pt-4"
          >
            <header className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold tabular-nums">
                {formatPageRange(pageRange.firstPage, pageRange.lastPage)}
              </h3>
              {pageRange.trialledClassWon ? (
                <Badge className="rounded-sm border-transparent bg-success-muted text-success">
                  Wygrywa próbowana klasa
                </Badge>
              ) : (
                <Badge className="rounded-sm border-transparent bg-warning-muted text-warning">
                  Wygrywa: {pageRange.documentClassName ?? "Nieznany"}
                </Badge>
              )}
            </header>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Uzasadnienie klasyfikacji
              </span>
              <p className="rounded-md bg-muted px-3 py-2 text-base">
                {pageRange.classificationReason}
              </p>
            </div>
            {pageRange.trialledClassWon ? null : (
              <p className="text-xs text-muted-foreground">
                Ekstrakcja użyła próbowanej konfiguracji.
              </p>
            )}
            {range.values.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Brak wartości odczytanych dla tego zakresu stron.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {range.values.map((item) => {
                  const value = normalizeValue(item.extractedValue.value);
                  const requiredEmpty = isRequiredEmpty(
                    item.extractedValue,
                    requiredNames
                  );
                  const evidence = item.extractedValue.evidence ?? null;
                  return (
                    <li
                      key={item.key}
                      className={cn(
                        "flex flex-col gap-1 border-l-2 py-2 pl-3",
                        item.changed
                          ? "border-l-primary"
                          : requiredEmpty
                            ? "border-l-warning bg-warning-muted"
                            : "border-l-transparent"
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatExtractedValueLabel(item.extractedValue)}
                        </span>
                        {item.changed ? (
                          <motion.span
                            initial={reduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                          >
                            <Badge
                              variant="outline"
                              className="rounded-sm border-primary text-primary"
                            >
                              Zmieniono
                            </Badge>
                          </motion.span>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold tabular-nums">
                        <span>{value ?? "—"}</span>
                        {requiredEmpty ? (
                          <Badge className="rounded-sm border-transparent bg-warning-muted text-warning">
                            <TriangleAlert aria-hidden="true" />
                            Pusto
                          </Badge>
                        ) : null}
                      </div>
                      {item.changed ? (
                        <p className="text-xs text-muted-foreground">
                          Poprzednio:{" "}
                          {item.previousValue === null ? (
                            "—"
                          ) : (
                            <s>{item.previousValue}</s>
                          )}
                        </p>
                      ) : null}
                      {evidence !== null ? (
                        <TrialEvidence evidence={evidence} />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.article>
        );
      })}
    </>
  );
}
