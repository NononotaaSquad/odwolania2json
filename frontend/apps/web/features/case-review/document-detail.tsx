"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs";
import {
  AlertCircle,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { TableSkeleton } from "@/features/app-shell/page-states";
import { toUserMessage } from "@/lib/api/client";
import {
  useChangeDocumentClass,
  useReExtractDocument,
  useRemoveDocument,
  useRetryDocument,
} from "@/lib/api/generated/case-review-controller/case-review-controller";
import { useListDocumentClasses } from "@/lib/api/generated/document-class-controller/document-class-controller";
import type {
  ApprovalResponse,
  CaseResponse,
  DocumentResponse,
} from "@/lib/api/generated/model";

import {
  formatClassVersion,
  formatDateTime,
  formatPageRange,
} from "./case-format";
import {
  UNKNOWN_CLASS_LABEL,
  UNKNOWN_CLASS_VALUE,
  approvalsNewestFirst,
  currentClassValue,
  documentClassName,
  documentClassOptions,
  documentLocation,
  hasText,
  openConflictFieldValueIds,
} from "./case-review";
import type { FieldTarget } from "./field-values-table";
import { FieldValuesTable } from "./field-values-table";
import { JsonExportTab } from "./json-export-tab";
import { ReasonButton } from "./reason-button";
import { DocumentStatusBadge } from "./status-badge";
import { useInvalidateCase } from "./use-invalidate-case";

const REPROCESS_TOAST = "Dokument zostanie ponownie przetworzony";

export function DocumentDetail({
  reviewedCase,
  caseDocument,
  lockReason,
  fieldTarget,
  onRemoved,
}: {
  reviewedCase: CaseResponse;
  caseDocument: DocumentResponse;
  lockReason: string | null;
  fieldTarget: FieldTarget | null;
  onRemoved: () => void;
}) {
  const headingId = useId();
  const [removeOpen, setRemoveOpen] = useState(false);
  const invalidate = useInvalidateCase(reviewedCase.id);
  const retryDocument = useRetryDocument({
    mutation: {
      onSuccess: () => {
        void invalidate();
        toast.success(REPROCESS_TOAST);
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });

  const name = documentClassName(caseDocument);
  const version = formatClassVersion(caseDocument.classVersion);
  const conflictIds = openConflictFieldValueIds(
    reviewedCase.crossDocumentConflicts
  );

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id={headingId}
            className={
              name === null
                ? "text-xl font-semibold text-muted-foreground italic"
                : "text-xl font-semibold text-primary"
            }
          >
            {name ?? UNKNOWN_CLASS_LABEL}
          </h2>
          {version !== null ? (
            <Badge variant="outline" className="tabular-nums">
              {version}
            </Badge>
          ) : null}
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatPageRange(caseDocument.pageRange)}
          </span>
          {caseDocument.status === "EXTRACTED" ? null : (
            <DocumentStatusBadge status={caseDocument.status} />
          )}
        </div>
        <DocumentActions
          caseId={reviewedCase.id}
          caseDocument={caseDocument}
          lockReason={lockReason}
          onRemove={() => {
            setRemoveOpen(true);
          }}
        />
      </div>

      {hasText(caseDocument.classificationReason) ? (
        <div className="flex max-w-180 flex-col gap-1">
          <h3 className="text-sm font-semibold">Uzasadnienie klasyfikacji</h3>
          <p className="rounded-md bg-muted px-4 py-3 text-base">
            {caseDocument.classificationReason}
          </p>
        </div>
      ) : null}

      {caseDocument.status === "PROCESSING" ? (
        <div className="flex flex-col gap-3">
          <p
            aria-live="polite"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Loader2
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
            Trwa klasyfikacja i ekstrakcja…
          </p>
          <TableSkeleton />
        </div>
      ) : caseDocument.status === "FAILED" ? (
        <Alert
          variant="destructive"
          className="max-w-180 border-destructive px-4 py-3"
        >
          <AlertCircle aria-hidden="true" />
          <AlertTitle className="text-base font-semibold">
            Przetwarzanie nie powiodło się
          </AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3 text-foreground">
            {hasText(caseDocument.failureReason) ? (
              <p>{caseDocument.failureReason}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <ReasonButton
                disabledReason={lockReason}
                disabled={retryDocument.isPending}
                onClick={() => {
                  retryDocument.mutate({
                    id: reviewedCase.id,
                    documentId: caseDocument.id,
                  });
                }}
              >
                {retryDocument.isPending ? (
                  <Loader2
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                ) : (
                  <RotateCw aria-hidden="true" />
                )}
                Ponów
              </ReasonButton>
              <ReasonButton
                variant="outline"
                disabledReason={lockReason}
                onClick={() => {
                  setRemoveOpen(true);
                }}
              >
                Usuń ze sprawy
              </ReasonButton>
            </div>
          </AlertDescription>
        </Alert>
      ) : caseDocument.unknown ? (
        <p className="max-w-180 text-base">
          Dokument nie pasuje do żadnej klasy dokumentu. Nie ma wartości do
          wyodrębnienia.
        </p>
      ) : (
        <Tabs defaultValue="fields">
          <TabsList variant="line">
            <TabsTrigger value="fields">Pola</TabsTrigger>
            <TabsTrigger value="json">Eksport JSON</TabsTrigger>
            <TabsTrigger value="approvals">Historia zatwierdzeń</TabsTrigger>
          </TabsList>
          <TabsContent value="fields" className="pt-2">
            <FieldValuesTable
              caseId={reviewedCase.id}
              caseDocument={caseDocument}
              conflictFieldValueIds={conflictIds}
              lockReason={lockReason}
              fieldTarget={fieldTarget}
            />
          </TabsContent>
          <TabsContent value="json" className="pt-2">
            <JsonExportTab
              caseId={reviewedCase.id}
              documentId={caseDocument.id}
            />
          </TabsContent>
          <TabsContent value="approvals" className="pt-2">
            <ApprovalHistory approvals={reviewedCase.approvals} />
          </TabsContent>
        </Tabs>
      )}

      <RemoveDocumentDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        reviewedCase={reviewedCase}
        caseDocument={caseDocument}
        onRemoved={onRemoved}
      />
    </section>
  );
}

function DocumentActions({
  caseId,
  caseDocument,
  lockReason,
  onRemove,
}: {
  caseId: string;
  caseDocument: DocumentResponse;
  lockReason: string | null;
  onRemove: () => void;
}) {
  const labelId = useId();
  const invalidate = useInvalidateCase(caseId);
  const classesQuery = useListDocumentClasses({ status: "ACTIVE" });
  const mutationOptions = {
    mutation: {
      onSuccess: () => {
        void invalidate();
        toast.success(REPROCESS_TOAST);
      },
      onError: (error: unknown) => {
        toast.error(toUserMessage(error));
      },
    },
  };
  const changeDocumentClass = useChangeDocumentClass(mutationOptions);
  const reExtractDocument = useReExtractDocument(mutationOptions);

  const reason =
    lockReason ??
    (caseDocument.status === "PROCESSING" ? "Trwa przetwarzanie." : null);
  const currentValue = currentClassValue(caseDocument);
  const items = [
    ...documentClassOptions(
      classesQuery.data?.data ?? [],
      caseDocument.documentClass
    ),
    { value: UNKNOWN_CLASS_VALUE, label: UNKNOWN_CLASS_LABEL },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Label id={labelId} className="text-xs text-muted-foreground">
        Zmień klasę
      </Label>
      <Select
        items={items}
        value={currentValue}
        disabled={reason !== null || changeDocumentClass.isPending}
        onValueChange={(value) => {
          if (value === null || value === currentValue) return;
          changeDocumentClass.mutate({
            id: caseId,
            documentId: caseDocument.id,
            data: {
              documentClassId: value === UNKNOWN_CLASS_VALUE ? null : value,
            },
          });
        }}
      >
        <SelectTrigger
          aria-labelledby={labelId}
          title={reason ?? undefined}
          className="min-w-56"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ReasonButton
        variant="outline"
        disabledReason={reason}
        disabled={reExtractDocument.isPending}
        onClick={() => {
          reExtractDocument.mutate({ id: caseId, documentId: caseDocument.id });
        }}
      >
        {reExtractDocument.isPending ? (
          <Loader2 aria-hidden="true" className="motion-safe:animate-spin" />
        ) : (
          <RefreshCw aria-hidden="true" />
        )}
        Ponowna ekstrakcja
      </ReasonButton>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Więcej działań dokumentu"
            />
          }
        >
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-48">
          <DropdownMenuItem
            variant="destructive"
            disabled={lockReason !== null}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
            Usuń ze sprawy
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function RemoveDocumentDialog({
  open,
  onOpenChange,
  reviewedCase,
  caseDocument,
  onRemoved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reviewedCase: CaseResponse;
  caseDocument: DocumentResponse;
  onRemoved: () => void;
}) {
  const invalidate = useInvalidateCase(reviewedCase.id);
  const removeDocument = useRemoveDocument({
    mutation: {
      onSuccess: () => {
        onOpenChange(false);
        void invalidate();
        toast.success("Usunięto dokument ze sprawy");
        onRemoved();
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
      }}
    >
      <AlertDialogContent className="data-[size=default]:sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base font-semibold">
            Usunąć dokument ze sprawy?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Dokument {documentLocation(caseDocument, reviewedCase.sourceFiles)}{" "}
            zostanie usunięty ze sprawy razem z jego wartościami.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Anuluj</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={removeDocument.isPending}
            onClick={() => {
              removeDocument.mutate({
                id: reviewedCase.id,
                documentId: caseDocument.id,
              });
            }}
          >
            {removeDocument.isPending ? (
              <Loader2
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
            ) : null}
            Usuń ze sprawy
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ApprovalHistory({
  approvals,
}: {
  approvals: readonly ApprovalResponse[];
}) {
  const sorted = approvalsNewestFirst(approvals);

  if (sorted.length === 0) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        Sprawa nie była jeszcze zatwierdzana.
      </p>
    );
  }

  return (
    <ul className="flex max-w-180 flex-col border-t border-border">
      {sorted.map((approval, index) => (
        <li
          key={`${approval.approvedAt}-${String(index)}`}
          className="border-b border-border py-2 text-sm tabular-nums"
        >
          Zatwierdzono {formatDateTime(approval.approvedAt)}
        </li>
      ))}
    </ul>
  );
}
