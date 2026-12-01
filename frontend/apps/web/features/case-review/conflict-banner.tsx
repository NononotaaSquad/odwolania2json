"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Button } from "@workspace/ui/components/button";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";

import { toUserMessage } from "@/lib/api/client";
import { useDismissCrossDocumentConflict } from "@/lib/api/generated/case-review-controller/case-review-controller";
import type {
  CaseResponse,
  CrossDocumentConflictResponse,
} from "@/lib/api/generated/model";

import {
  conflictFieldLabel,
  documentNameById,
  splitConflicts,
} from "./case-review";
import { ReasonButton } from "./reason-button";
import { useInvalidateCase } from "./use-invalidate-case";

export function ConflictBanner({
  reviewedCase,
  lockReason,
  onShowField,
}: {
  reviewedCase: CaseResponse;
  lockReason: string | null;
  onShowField: (documentId: string, fieldValueId: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const invalidate = useInvalidateCase(reviewedCase.id);
  const dismissConflict = useDismissCrossDocumentConflict({
    mutation: {
      onSuccess: () => {
        void invalidate();
        toast.success("Oznaczono, że to nie konflikt");
      },
      onError: (error) => {
        toast.error(toUserMessage(error));
      },
    },
  });

  if (reviewedCase.crossDocumentConflicts.length === 0) return null;

  const { open, dismissed } = splitConflicts(
    reviewedCase.crossDocumentConflicts
  );
  const duration = reduceMotion === true ? 0 : 0.2;

  return (
    <section
      aria-label="Konflikty między dokumentami"
      className="flex flex-col gap-2"
    >
      <AnimatePresence mode="wait" initial={false}>
        {open.length > 0 ? (
          <motion.div
            key="open"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration, ease: "easeOut" }}
          >
            <Alert className="border-warning bg-warning-muted px-4 py-3 text-foreground">
              <AlertTriangle aria-hidden="true" className="text-warning" />
              <AlertTitle className="font-semibold">
                Konflikty między dokumentami ({String(open.length)})
              </AlertTitle>
              <AlertDescription className="text-foreground">
                <ul className="mt-1 flex flex-col">
                  <AnimatePresence initial={false}>
                    {open.map((conflict) => (
                      <motion.li
                        key={conflict.id}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-warning/30 py-2">
                          <ConflictText
                            conflict={conflict}
                            reviewedCase={reviewedCase}
                          />
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                onShowField(
                                  conflict.firstDocumentId,
                                  conflict.firstFieldValueId
                                );
                              }}
                            >
                              Pokaż pole
                            </Button>
                            <ReasonButton
                              variant="ghost"
                              size="sm"
                              disabledReason={lockReason}
                              disabled={dismissConflict.isPending}
                              onClick={() => {
                                dismissConflict.mutate({
                                  id: reviewedCase.id,
                                  conflictId: conflict.id,
                                });
                              }}
                            >
                              To nie konflikt
                            </ReasonButton>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </AlertDescription>
            </Alert>
          </motion.div>
        ) : (
          <motion.div
            key="resolved"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration, ease: "easeOut" }}
          >
            <Alert className="border-success bg-success-muted px-4 py-3 text-foreground">
              <CheckCircle2 aria-hidden="true" className="text-success" />
              <AlertTitle className="font-semibold">
                Brak otwartych konfliktów między dokumentami
              </AlertTitle>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {dismissed.length > 0 ? (
        <details className="group rounded-lg border border-border px-4 py-2 text-sm">
          <summary className="cursor-pointer rounded-sm text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
            Odrzucone ({String(dismissed.length)})
          </summary>
          <ul className="mt-2 flex flex-col">
            {dismissed.map((conflict) => (
              <li key={conflict.id} className="border-t border-border py-2">
                <ConflictText conflict={conflict} reviewedCase={reviewedCase} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function ConflictText({
  conflict,
  reviewedCase,
}: {
  conflict: CrossDocumentConflictResponse;
  reviewedCase: CaseResponse;
}) {
  return (
    <p className="min-w-0 text-sm">
      <span className="font-semibold">{conflictFieldLabel(conflict)}</span>
      {" — "}
      {documentNameById(reviewedCase, conflict.firstDocumentId)} „
      {conflict.firstValue}” ↔{" "}
      {documentNameById(reviewedCase, conflict.secondDocumentId)} „
      {conflict.secondValue}”
    </p>
  );
}
