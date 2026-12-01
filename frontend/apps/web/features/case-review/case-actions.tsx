"use client";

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
import { Button } from "@workspace/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { toUserMessage } from "@/lib/api/client";
import {
  useApproveCase,
  useListJsonExports,
  useReExtractCase,
  useReopenCase,
} from "@/lib/api/generated/case-review-controller/case-review-controller";
import type { CaseResponse } from "@/lib/api/generated/model";

import { JSON_FILE_FORMS, formatCount } from "./case-format";
import { approvalBlockedReason, describeApprovalWarning } from "./case-review";
import { downloadJsonExport } from "./json-export-tab";
import { ReasonButton } from "./reason-button";
import { useInvalidateCase } from "./use-invalidate-case";

export function CaseActions({ reviewedCase }: { reviewedCase: CaseResponse }) {
  return (
    <>
      {reviewedCase.status === "APPROVED" ? (
        <DownloadJsonExportsButton caseId={reviewedCase.id} />
      ) : (
        <ApproveCaseButton reviewedCase={reviewedCase} />
      )}
      <CaseMoreMenu reviewedCase={reviewedCase} />
    </>
  );
}

function ApproveCaseButton({ reviewedCase }: { reviewedCase: CaseResponse }) {
  const invalidate = useInvalidateCase(reviewedCase.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const approveCase = useApproveCase({
    mutation: {
      onSuccess: () => {
        setConfirmOpen(false);
        void invalidate();
        toast.success("Zatwierdzono sprawę");
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });
  const warnings = reviewedCase.approvalWarnings;

  function approve(warningsConfirmed: boolean) {
    approveCase.mutate({ id: reviewedCase.id, data: { warningsConfirmed } });
  }

  return (
    <>
      <ReasonButton
        disabledReason={approvalBlockedReason(reviewedCase)}
        disabled={approveCase.isPending}
        onClick={() => {
          if (warnings.length > 0) {
            setConfirmOpen(true);
          } else {
            approve(false);
          }
        }}
      >
        {approveCase.isPending && !confirmOpen ? (
          <Loader2 aria-hidden="true" className="motion-safe:animate-spin" />
        ) : (
          <CheckCircle2 aria-hidden="true" />
        )}
        Zatwierdź sprawę
      </ReasonButton>
      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
        }}
      >
        <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-semibold">
              Sprawa ma ostrzeżenia
            </AlertDialogTitle>
            <AlertDialogDescription>
              Sprawdź je przed zatwierdzeniem sprawy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="flex flex-col gap-2 text-sm">
            {warnings.map((warning, index) => (
              <li
                key={`${warning.kind}-${warning.documentId ?? ""}-${warning.fieldName ?? ""}-${warning.crossDocumentConflictId ?? ""}-${String(index)}`}
                className="flex items-start gap-2"
              >
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-warning"
                />
                <span>{describeApprovalWarning(warning, reviewedCase)}</span>
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogCancel>Wróć do weryfikacji</AlertDialogCancel>
            <AlertDialogAction
              disabled={approveCase.isPending}
              onClick={() => {
                approve(true);
              }}
            >
              {approveCase.isPending ? (
                <Loader2
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
              ) : null}
              Zatwierdź mimo ostrzeżeń
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function DownloadJsonExportsButton({ caseId }: { caseId: string }) {
  const exportsQuery = useListJsonExports(caseId);
  const jsonExports = exportsQuery.data?.data ?? [];
  const count = jsonExports.length;

  if (exportsQuery.isPending) {
    return (
      <Button disabled>
        <Loader2 aria-hidden="true" className="motion-safe:animate-spin" />
        Pobierz eksporty JSON
      </Button>
    );
  }

  return (
    <ReasonButton
      disabledReason={
        !exportsQuery.isError && count === 0
          ? "Sprawa nie ma eksportów JSON."
          : null
      }
      onClick={() => {
        if (exportsQuery.isError) {
          toast.error(toUserMessage(exportsQuery.error));
          void exportsQuery.refetch();
          return;
        }
        for (const jsonExport of jsonExports) {
          downloadJsonExport(jsonExport);
        }
        toast.success(`Pobrano ${formatCount(count, JSON_FILE_FORMS)}`);
      }}
    >
      <Download aria-hidden="true" />
      {exportsQuery.isError
        ? "Pobierz eksporty JSON"
        : `Pobierz eksporty JSON (${String(count)})`}
    </ReasonButton>
  );
}

function CaseMoreMenu({ reviewedCase }: { reviewedCase: CaseResponse }) {
  const invalidate = useInvalidateCase(reviewedCase.id);
  const reExtractCase = useReExtractCase({
    mutation: {
      onSuccess: () => {
        void invalidate();
        toast.success("Sprawa zostanie ponownie przetworzona");
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });
  const reopenCase = useReopenCase({
    mutation: {
      onSuccess: () => {
        void invalidate();
        toast.success("Sprawa jest ponownie do weryfikacji");
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon" aria-label="Więcej działań" />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-56">
        <DropdownMenuItem
          disabled={
            reviewedCase.status !== "TO_REVIEW" || reExtractCase.isPending
          }
          onClick={() => {
            reExtractCase.mutate({ id: reviewedCase.id });
          }}
        >
          <RefreshCw aria-hidden="true" />
          Ponowna ekstrakcja sprawy
        </DropdownMenuItem>
        {reviewedCase.status === "APPROVED" ? (
          <DropdownMenuItem
            disabled={reopenCase.isPending}
            onClick={() => {
              reopenCase.mutate({ id: reviewedCase.id });
            }}
          >
            <RotateCcw aria-hidden="true" />
            Otwórz ponownie
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
