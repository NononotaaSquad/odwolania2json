"use client";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { Loader2 } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Fragment, useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { isApiError, toUserMessage } from "@/lib/api/client";
import { useCorrectFieldValue } from "@/lib/api/generated/case-review-controller/case-review-controller";
import type {
  DocumentResponse,
  FieldValueResponse,
} from "@/lib/api/generated/model";

import {
  EMPTY_VALUE,
  formatConfidence,
  formatFieldValue,
  formatPage,
} from "./case-format";
import type { FieldValueFlags } from "./case-review";
import {
  displayedValue,
  fieldErrorMessage,
  fieldValueFlags,
  groupFieldValues,
  isCorrected,
  isFlagged,
  isLongQuote,
} from "./case-review";
import { ReasonButton } from "./reason-button";
import { WarningBadge } from "./status-badge";
import { useInvalidateCase } from "./use-invalidate-case";

export interface FieldTarget {
  fieldValueId: string;
  requestId: number;
}

export function fieldRowId(fieldValueId: string): string {
  return `field-value-${fieldValueId}`;
}

export function FieldValuesTable({
  caseId,
  caseDocument,
  conflictFieldValueIds,
  lockReason,
  fieldTarget,
}: {
  caseId: string;
  caseDocument: DocumentResponse;
  conflictFieldValueIds: ReadonlySet<string>;
  lockReason: string | null;
  fieldTarget: FieldTarget | null;
}) {
  const reduceMotion = useReducedMotion();
  const groups = groupFieldValues(caseDocument.fieldValues);

  useEffect(() => {
    if (fieldTarget === null) return;
    const row = document.getElementById(fieldRowId(fieldTarget.fieldValueId));
    if (row === null) return;
    row.scrollIntoView({
      block: "center",
      behavior: reduceMotion === true ? "auto" : "smooth",
    });
    row.focus({ preventScroll: true });
  }, [fieldTarget, reduceMotion]);

  if (groups.length === 0) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        Klasa dokumentu nie ma pól do wyodrębnienia.
      </p>
    );
  }

  return (
    <Table className="tabular-nums">
      <TableHeader>
        <TableRow className="bg-muted hover:bg-muted">
          <TableHead className="w-56 text-xs font-semibold">Pole</TableHead>
          <TableHead className="text-xs font-semibold">Wartość</TableHead>
          <TableHead className="text-xs font-semibold">Dowód</TableHead>
          <TableHead className="w-36 text-xs font-semibold">Pewność</TableHead>
          <TableHead className="w-24">
            <span className="sr-only">Działania</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((group) => (
          <Fragment key={group.key}>
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={5}
                className="pt-4 text-xs font-semibold text-muted-foreground"
              >
                {group.label}
              </TableCell>
            </TableRow>
            {group.fieldValues.map((fieldValue) => (
              <FieldValueRow
                key={fieldValue.id}
                caseId={caseId}
                documentId={caseDocument.id}
                fieldValue={fieldValue}
                flags={fieldValueFlags(fieldValue, conflictFieldValueIds)}
                lockReason={lockReason}
              />
            ))}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}

function correctionErrorMessage(error: unknown): string {
  const fieldErrors = isApiError(error) ? error.fieldErrors : [];
  return fieldErrorMessage(fieldErrors, "value") ?? toUserMessage(error);
}

function FieldValueRow({
  caseId,
  documentId,
  fieldValue,
  flags,
  lockReason,
}: {
  caseId: string;
  documentId: string;
  fieldValue: FieldValueResponse;
  flags: FieldValueFlags;
  lockReason: string | null;
}) {
  const errorId = useId();
  const invalidate = useInvalidateCase(caseId);
  const [draft, setDraft] = useState<string | null>(null);
  const correctFieldValue = useCorrectFieldValue({
    mutation: {
      onSuccess: () => {
        setDraft(null);
        void invalidate();
        toast.success("Zapisano korektę");
      },
    },
  });
  const flagged = isFlagged(flags);
  const correctionError = correctFieldValue.isError
    ? correctionErrorMessage(correctFieldValue.error)
    : null;

  function startEditing() {
    correctFieldValue.reset();
    setDraft(displayedValue(fieldValue) ?? "");
  }

  function cancel() {
    correctFieldValue.reset();
    setDraft(null);
  }

  function save() {
    if (draft === null || draft.trim() === "") return;
    correctFieldValue.mutate({
      id: caseId,
      documentId,
      fieldValueId: fieldValue.id,
      data: { value: draft.trim() },
    });
  }

  return (
    <TableRow
      id={fieldRowId(fieldValue.id)}
      tabIndex={-1}
      className={cn(
        "align-top transition-colors duration-250 ease-out focus-visible:outline-2 focus-visible:outline-ring",
        flagged ? "bg-warning-muted hover:bg-warning-muted" : "hover:bg-accent"
      )}
    >
      <TableCell
        className={cn(
          "whitespace-normal",
          flagged && "border-l-3 border-l-warning"
        )}
      >
        <div className="flex flex-col gap-1">
          <span className="text-sm">{fieldValue.fieldName}</span>
          {fieldValue.required ? (
            <span className="text-xs text-muted-foreground">wymagane</span>
          ) : null}
          {flags.requiredEmpty || flags.conflict ? (
            <span className="flex flex-wrap gap-1">
              {flags.requiredEmpty ? (
                <WarningBadge>Puste pole wymagane</WarningBadge>
              ) : null}
              {flags.conflict ? <WarningBadge>Konflikt</WarningBadge> : null}
            </span>
          ) : null}
        </div>
      </TableCell>

      <TableCell className="whitespace-normal">
        {draft !== null ? (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Input
                autoFocus
                value={draft}
                aria-label={`Wartość pola ${fieldValue.fieldName}`}
                aria-invalid={correctionError !== null}
                aria-describedby={
                  correctionError !== null ? errorId : undefined
                }
                placeholder={
                  fieldValue.valueType === "DATE" ? "RRRR-MM-DD" : undefined
                }
                className="max-w-80"
                onChange={(event) => {
                  setDraft(event.target.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    save();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    cancel();
                  }
                }}
              />
              <Button
                variant="outline"
                size="sm"
                disabled={correctFieldValue.isPending || draft.trim() === ""}
                onClick={save}
              >
                {correctFieldValue.isPending ? (
                  <Loader2
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                ) : null}
                Zapisz korektę
              </Button>
              <Button variant="ghost" size="sm" onClick={cancel}>
                Anuluj
              </Button>
            </div>
            {correctionError !== null ? (
              <p id={errorId} className="text-xs text-destructive">
                {correctionError}
              </p>
            ) : null}
          </div>
        ) : (
          <ValueDisplay fieldValue={fieldValue} />
        )}
      </TableCell>

      <TableCell className="whitespace-normal">
        <EvidenceDisplay fieldValue={fieldValue} />
      </TableCell>

      <TableCell className="whitespace-normal">
        <div className="flex flex-col items-start gap-1">
          <span className="text-sm">
            {formatConfidence(fieldValue.evidence?.confidence)}
          </span>
          {flags.lowConfidence ? (
            <WarningBadge>Niska pewność</WarningBadge>
          ) : null}
        </div>
      </TableCell>

      <TableCell className="text-right">
        {draft === null ? (
          <ReasonButton
            variant="ghost"
            size="sm"
            disabledReason={lockReason}
            onClick={startEditing}
          >
            Popraw
          </ReasonButton>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

function ValueDisplay({ fieldValue }: { fieldValue: FieldValueResponse }) {
  const value = formatFieldValue(
    displayedValue(fieldValue),
    fieldValue.valueType
  );

  if (!isCorrected(fieldValue)) {
    return <span className="text-sm">{value}</span>;
  }

  return (
    <div className="flex flex-col gap-0.5">
      <span className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">{value}</span>
        <Badge variant="secondary">Skorygowano</Badge>
      </span>
      <span className="text-xs text-muted-foreground">
        Odczytano:{" "}
        <s>
          {formatFieldValue(fieldValue.extractedValue, fieldValue.valueType)}
        </s>
      </span>
    </div>
  );
}

function EvidenceDisplay({ fieldValue }: { fieldValue: FieldValueResponse }) {
  const [expanded, setExpanded] = useState(false);
  const evidence = fieldValue.evidence;

  if (evidence === null || evidence === undefined) {
    return <span className="text-sm text-muted-foreground">{EMPTY_VALUE}</span>;
  }

  const longQuote = isLongQuote(evidence.sourceQuote);

  return (
    <div className="flex max-w-120 flex-col items-start gap-1">
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatPage(evidence.sourcePage)}
      </span>
      {evidence.sourceQuote.trim() === "" ? null : (
        <blockquote
          className={cn(
            "border-l-2 border-border bg-muted px-2 py-1 text-sm",
            longQuote && !expanded && "line-clamp-2"
          )}
        >
          „{evidence.sourceQuote}”
        </blockquote>
      )}
      {longQuote ? (
        <Button
          variant="link"
          size="xs"
          className="h-auto px-0"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded((current) => !current);
          }}
        >
          {expanded ? "Zwiń" : "Pokaż całość"}
        </Button>
      ) : null}
    </div>
  );
}
