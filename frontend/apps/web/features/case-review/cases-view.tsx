"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { AlertCircle, FolderOpen, Loader2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { PageContent } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { isApiError, toUserMessage } from "@/lib/api/client";
import {
  getListCasesQueryKey,
  useListCases,
  useUploadCase,
} from "@/lib/api/generated/case-review-controller/case-review-controller";
import type {
  CaseResponse,
  CaseSummaryResponse,
} from "@/lib/api/generated/model";

import { formatDateTime } from "./case-format";
import {
  acceptedFiles,
  duplicateWarningMessage,
  fileKey,
  isAnyCaseProcessing,
  mergeFiles,
  sortCasesNewestFirst,
} from "./case-list";
import { POLL_INTERVAL_MS } from "./case-review";
import { CaseUploadZone } from "./case-upload-zone";
import { CaseStatusBadge } from "./status-badge";

export function CasesView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);

  const casesQuery = useListCases({
    query: {
      refetchInterval: (query) =>
        isAnyCaseProcessing(query.state.data?.data ?? [])
          ? POLL_INTERVAL_MS
          : false,
    },
  });

  const uploadCase = useUploadCase({
    mutation: {
      onSuccess: (response) => {
        setFiles([]);
        void queryClient.invalidateQueries({
          queryKey: getListCasesQueryKey(),
        });
        notifyCaseCreated(response.data, (caseId) => {
          router.push(`/cases/${caseId}`);
        });
      },
    },
  });

  const filesToSend = acceptedFiles(files);
  const uploadFieldErrors = isApiError(uploadCase.error)
    ? uploadCase.error.fieldErrors
    : [];
  const fileNames = new Set(files.map((file) => file.name));
  const rowErrors = new Map<string, string>();
  for (const fieldError of uploadFieldErrors) {
    if (fieldError.field !== null && fileNames.has(fieldError.field)) {
      rowErrors.set(fieldError.field, fieldError.message);
    }
  }
  const generalUploadErrors = uploadFieldErrors
    .filter(
      (fieldError) =>
        fieldError.field === null || !fileNames.has(fieldError.field)
    )
    .map((fieldError) => fieldError.message);

  return (
    <>
      <PageHeader
        title="Sprawy"
        meta="Wgraj pliki PDF jednej sprawy. Sprawa przechodzi do weryfikacji po klasyfikacji i ekstrakcji."
        actions={
          <Button
            disabled={filesToSend.length === 0 || uploadCase.isPending}
            onClick={() => {
              uploadCase.mutate({ data: { files: filesToSend } });
            }}
          >
            {uploadCase.isPending ? (
              <Loader2
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
            ) : null}
            Utwórz sprawę
          </Button>
        }
      />
      <PageContent>
        <CaseUploadZone
          files={files}
          rowErrors={rowErrors}
          disabled={uploadCase.isPending}
          onAddFiles={(added) => {
            uploadCase.reset();
            setFiles((current) => mergeFiles(current, added));
          }}
          onRemoveFile={(key) => {
            uploadCase.reset();
            setFiles((current) =>
              current.filter((file) => fileKey(file) !== key)
            );
          }}
        />

        {uploadCase.isError ? (
          <Alert variant="destructive" className="max-w-180 border-destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle className="font-semibold">
              Coś poszło nie tak
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-1 text-foreground">
              <p>{toUserMessage(uploadCase.error)}</p>
              {generalUploadErrors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </AlertDescription>
          </Alert>
        ) : null}

        <section
          aria-labelledby="cases-heading"
          className="flex flex-col gap-3"
        >
          <h2 id="cases-heading" className="sr-only">
            Lista spraw
          </h2>
          {casesQuery.isPending ? (
            <TableSkeleton />
          ) : casesQuery.isError ? (
            <ErrorState
              error={casesQuery.error}
              onRetry={() => {
                void casesQuery.refetch();
              }}
            />
          ) : casesQuery.data.data.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              message="Nie ma jeszcze żadnej sprawy. Dodaj pliki PDF odwołania, aby utworzyć pierwszą."
            />
          ) : (
            <CasesTable
              cases={sortCasesNewestFirst(casesQuery.data.data)}
              onOpen={(caseId) => {
                router.push(`/cases/${caseId}`);
              }}
            />
          )}
        </section>
      </PageContent>
    </>
  );
}

function notifyCaseCreated(
  created: CaseResponse,
  openCase: (caseId: string) => void
) {
  const firstWarning = created.duplicateWarnings.at(0);
  if (firstWarning === undefined) {
    toast.success("Utworzono sprawę");
    return;
  }
  toast.warning("Utworzono sprawę", {
    description: created.duplicateWarnings
      .map(duplicateWarningMessage)
      .join(" "),
    action: {
      label: "Otwórz sprawę",
      onClick: () => {
        openCase(firstWarning.caseId);
      },
    },
  });
}

function CasesTable({
  cases,
  onOpen,
}: {
  cases: CaseSummaryResponse[];
  onOpen: (caseId: string) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <Table className="tabular-nums">
      <TableHeader>
        <TableRow className="bg-muted hover:bg-muted">
          <TableHead className="text-xs font-semibold">
            Etykieta sprawy
          </TableHead>
          <TableHead className="w-48 text-xs font-semibold">Status</TableHead>
          <TableHead className="w-48 text-xs font-semibold">
            Data wgrania
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <AnimatePresence initial={false}>
          {cases.map((item) => (
            <motion.tr
              key={item.id}
              data-slot="table-row"
              initial={reduceMotion === true ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-10 cursor-pointer border-b border-border transition-colors hover:bg-accent"
              onClick={() => {
                onOpen(item.id);
              }}
            >
              <TableCell className="max-w-0 truncate">
                <Link
                  href={`/cases/${item.id}`}
                  className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                >
                  {item.caseLabel}
                </Link>
              </TableCell>
              <TableCell>
                <CaseStatusBadge status={item.status} />
              </TableCell>
              <TableCell className="text-sm">
                {formatDateTime(item.uploadedAt)}
              </TableCell>
            </motion.tr>
          ))}
        </AnimatePresence>
      </TableBody>
    </Table>
  );
}
