"use client";

import { cn } from "@workspace/ui/lib/utils";

import type { DocumentResponse } from "@/lib/api/generated/model";

import {
  DOCUMENT_STATUS_LABELS,
  FLAGGED_FIELD_FORMS,
  formatClassVersion,
  formatCount,
  formatPageRange,
} from "./case-format";
import type { SourceFileGroup } from "./case-review";
import { documentClassName, documentFlagCounts } from "./case-review";
import { DocumentStatusBadge } from "./status-badge";

export function DocumentList({
  groups,
  selectedDocumentId,
  conflictFieldValueIds,
  onSelect,
}: {
  groups: readonly SourceFileGroup[];
  selectedDocumentId: string | null;
  conflictFieldValueIds: ReadonlySet<string>;
  onSelect: (documentId: string) => void;
}) {
  return (
    <nav aria-label="Dokumenty sprawy" className="flex flex-col gap-4">
      {groups.map((group) => (
        <div
          key={group.sourceFileId === "" ? "orphans" : group.sourceFileId}
          className="flex flex-col gap-1"
        >
          <h3 className="truncate px-3 text-xs text-muted-foreground">
            {group.fileName}
          </h3>
          <ul className="flex flex-col gap-0.5">
            {group.documents.map((caseDocument) => (
              <li key={caseDocument.id}>
                <DocumentListItem
                  caseDocument={caseDocument}
                  selected={caseDocument.id === selectedDocumentId}
                  flaggedCount={
                    documentFlagCounts(caseDocument, conflictFieldValueIds)
                      .total
                  }
                  onSelect={onSelect}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function DocumentListItem({
  caseDocument,
  selected,
  flaggedCount,
  onSelect,
}: {
  caseDocument: DocumentResponse;
  selected: boolean;
  flaggedCount: number;
  onSelect: (documentId: string) => void;
}) {
  const name = documentClassName(caseDocument);
  const version = formatClassVersion(caseDocument.classVersion);

  return (
    <button
      type="button"
      aria-current={selected ? "true" : undefined}
      onClick={() => {
        onSelect(caseDocument.id);
      }}
      className={cn(
        "relative flex w-full items-start justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden",
        selected &&
          "bg-accent text-accent-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.75 before:bg-primary"
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-2 text-sm">
          {name !== null ? (
            <span className="truncate font-semibold">{name}</span>
          ) : (
            <span className="text-muted-foreground italic">Nieznany</span>
          )}
          {version !== null ? (
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {version}
            </span>
          ) : null}
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
          {formatPageRange(caseDocument.pageRange)}
          {caseDocument.status === "EXTRACTED" ? (
            <span>· {DOCUMENT_STATUS_LABELS.EXTRACTED}</span>
          ) : (
            <DocumentStatusBadge status={caseDocument.status} />
          )}
        </span>
      </span>
      {flaggedCount > 0 ? (
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-warning tabular-nums">
          <span aria-hidden="true" className="size-2 rounded-full bg-warning" />
          <span aria-hidden="true">{String(flaggedCount)}</span>
          <span className="sr-only">
            {formatCount(flaggedCount, FLAGGED_FIELD_FORMS)}
          </span>
        </span>
      ) : null}
    </button>
  );
}
