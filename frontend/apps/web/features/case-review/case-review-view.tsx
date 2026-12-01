"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { AlertTriangle, FileText, Loader2 } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";

import { PageContent } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { useGetCase } from "@/lib/api/generated/case-review-controller/case-review-controller";
import type {
  CaseResponse,
  DuplicateWarningResponse,
} from "@/lib/api/generated/model";

import { duplicateWarningMessage } from "./case-list";
import {
  POLL_INTERVAL_MS,
  caseMeta,
  documentOptionLabel,
  editLockReason,
  groupDocumentsBySourceFile,
  isCaseBusy,
  openConflictFieldValueIds,
  resolveSelectedDocumentId,
} from "./case-review";
import { CaseActions } from "./case-actions";
import { CaseReviewSkeleton } from "./case-review-skeleton";
import { ConflictBanner } from "./conflict-banner";
import { DocumentDetail } from "./document-detail";
import { DocumentList } from "./document-list";
import type { FieldTarget } from "./field-values-table";
import { SplitDocumentDialog } from "./split-document-dialog";
import { CaseStatusBadge } from "./status-badge";

function documentHref(caseId: string, documentId: string): Route {
  // typedRoutes cannot check a query string built from runtime ids.
  return `/cases/${caseId}?documentId=${encodeURIComponent(documentId)}` as Route;
}

export function CaseReviewView({ caseId }: { caseId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [fieldTarget, setFieldTarget] = useState<FieldTarget | null>(null);

  const caseQuery = useGetCase(caseId, {
    query: {
      refetchInterval: (query) => {
        const current = query.state.data?.data;
        return current !== undefined && isCaseBusy(current)
          ? POLL_INTERVAL_MS
          : false;
      },
    },
  });

  if (caseQuery.isPending) return <CaseReviewSkeleton />;

  if (caseQuery.isError) {
    return (
      <>
        <PageHeader
          breadcrumbs={[
            { label: "Sprawy", href: "/cases" },
            { label: "Sprawa" },
          ]}
          title="Sprawa"
        />
        <PageContent>
          <ErrorState
            error={caseQuery.error}
            onRetry={() => {
              void caseQuery.refetch();
            }}
          />
        </PageContent>
      </>
    );
  }

  const reviewedCase = caseQuery.data.data;
  const selectedDocumentId = resolveSelectedDocumentId(
    searchParams.get("documentId"),
    reviewedCase
  );
  const selectedDocument = reviewedCase.documents.find(
    (item) => item.id === selectedDocumentId
  );
  const lockReason = editLockReason(reviewedCase.status);

  function selectDocument(documentId: string) {
    router.replace(documentHref(caseId, documentId), { scroll: false });
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Sprawy", href: "/cases" },
          { label: reviewedCase.caseLabel },
        ]}
        title={reviewedCase.caseLabel}
        status={<CaseStatusBadge status={reviewedCase.status} />}
        meta={caseMeta(reviewedCase)}
        actions={<CaseActions reviewedCase={reviewedCase} />}
      />
      <PageContent>
        <DuplicateWarnings warnings={reviewedCase.duplicateWarnings} />
        <ConflictBanner
          reviewedCase={reviewedCase}
          lockReason={lockReason}
          onShowField={(documentId, fieldValueId) => {
            setFieldTarget((current) => ({
              fieldValueId,
              requestId: (current?.requestId ?? 0) + 1,
            }));
            selectDocument(documentId);
          }}
        />
        {reviewedCase.documents.length === 0 ? (
          isCaseBusy(reviewedCase) ? (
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
          ) : (
            <EmptyState
              icon={FileText}
              message="Sprawa nie ma jeszcze żadnego dokumentu. Wydziel dokument z pliku źródłowego."
              action={
                <SplitDocumentDialog
                  reviewedCase={reviewedCase}
                  lockReason={lockReason}
                />
              }
            />
          )
        ) : (
          <CaseWorkspace
            reviewedCase={reviewedCase}
            selectedDocumentId={selectedDocumentId}
            lockReason={lockReason}
            onSelect={selectDocument}
          >
            {selectedDocument !== undefined ? (
              <DocumentDetail
                key={selectedDocument.id}
                reviewedCase={reviewedCase}
                caseDocument={selectedDocument}
                lockReason={lockReason}
                fieldTarget={fieldTarget}
                onRemoved={() => {
                  router.replace(`/cases/${caseId}`, { scroll: false });
                }}
              />
            ) : null}
          </CaseWorkspace>
        )}
      </PageContent>
    </>
  );
}

function CaseWorkspace({
  reviewedCase,
  selectedDocumentId,
  lockReason,
  onSelect,
  children,
}: {
  reviewedCase: CaseResponse;
  selectedDocumentId: string | null;
  lockReason: string | null;
  onSelect: (documentId: string) => void;
  children: React.ReactNode;
}) {
  const selectLabelId = useId();
  const groups = groupDocumentsBySourceFile(
    reviewedCase.sourceFiles,
    reviewedCase.documents
  );
  const conflictIds = openConflictFieldValueIds(
    reviewedCase.crossDocumentConflicts
  );
  const documentItems = groups.flatMap((group) =>
    group.documents.map((caseDocument) => ({
      value: caseDocument.id,
      label: documentOptionLabel(caseDocument, reviewedCase.sourceFiles),
    }))
  );

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
      <aside className="hidden w-70 shrink-0 flex-col gap-4 xl:flex">
        <DocumentList
          groups={groups}
          selectedDocumentId={selectedDocumentId}
          conflictFieldValueIds={conflictIds}
          onSelect={onSelect}
        />
        <div className="px-3">
          <SplitDocumentDialog
            reviewedCase={reviewedCase}
            lockReason={lockReason}
          />
        </div>
      </aside>

      <div className="flex flex-wrap items-end gap-3 xl:hidden">
        <div className="flex flex-col gap-1.5">
          <Label id={selectLabelId}>Dokument</Label>
          <Select
            items={documentItems}
            value={selectedDocumentId}
            onValueChange={(value) => {
              if (value !== null) onSelect(value);
            }}
          >
            <SelectTrigger aria-labelledby={selectLabelId} className="min-w-80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {documentItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <SplitDocumentDialog
          reviewedCase={reviewedCase}
          lockReason={lockReason}
        />
      </div>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function DuplicateWarnings({
  warnings,
}: {
  warnings: readonly DuplicateWarningResponse[];
}) {
  if (warnings.length === 0) return null;

  return (
    <Alert className="border-warning bg-warning-muted px-4 py-3 text-foreground">
      <AlertTriangle aria-hidden="true" className="text-warning" />
      <AlertTitle className="font-semibold">
        Ostrzeżenie o duplikacie
      </AlertTitle>
      <AlertDescription className="flex flex-col gap-1 text-foreground">
        {warnings.map((warning) => (
          <p key={`${warning.sourceFileId}-${warning.caseId}`}>
            {duplicateWarningMessage(warning)}{" "}
            <Link
              href={`/cases/${warning.caseId}`}
              className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              Otwórz sprawę
            </Link>
          </p>
        ))}
      </AlertDescription>
    </Alert>
  );
}
