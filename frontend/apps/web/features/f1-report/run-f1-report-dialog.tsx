"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { AlertCircle, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { ErrorState } from "@/features/app-shell/page-states";
import { toUserMessage } from "@/lib/api/client";
import { useListDocumentClasses } from "@/lib/api/generated/document-class-controller/document-class-controller";
import {
  getListF1ReportsQueryKey,
  useRunF1Report,
} from "@/lib/api/generated/f-1-report-controller/f-1-report-controller";

import {
  ACTIVE_VERSION,
  ALL_CLASSES,
  classVersionOptions,
  documentClassOptions,
  fieldErrorMessage,
  toRunF1ReportRequest,
} from "./run-f1-report";

export function RunF1ReportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const classLabelId = useId();
  const classErrorId = useId();
  const versionLabelId = useId();
  const versionErrorId = useId();
  const [documentClassId, setDocumentClassId] = useState<string>(ALL_CLASSES);
  const [classVersion, setClassVersion] = useState<string>(ACTIVE_VERSION);

  const classesQuery = useListDocumentClasses(
    { status: "ACTIVE" },
    { query: { enabled: open } }
  );
  const runReport = useRunF1Report({
    mutation: {
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: getListF1ReportsQueryKey(),
        });
        toast.success("Uruchomiono raport F1. Wynik jest na liście raportów.");
        setDocumentClassId(ALL_CLASSES);
        setClassVersion(ACTIVE_VERSION);
        onOpenChange(false);
      },
    },
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setDocumentClassId(ALL_CLASSES);
      setClassVersion(ACTIVE_VERSION);
      runReport.reset();
    }
    onOpenChange(next);
  };

  const documentClasses = classesQuery.data?.data ?? [];
  const classOptions = documentClassOptions(documentClasses);
  const selectedClass = documentClasses.find(
    (documentClass) => documentClass.id === documentClassId
  );
  const versionOptions = classVersionOptions(selectedClass?.classVersion);
  const fieldErrors = runReport.error?.fieldErrors ?? [];
  const classError = fieldErrorMessage(fieldErrors, "documentClassId");
  const versionError = fieldErrorMessage(fieldErrors, "classVersion");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        handleOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-120">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            Uruchom raport F1
          </DialogTitle>
          <DialogDescription className="text-base">
            Raport porównuje eksporty JSON z oczekiwanym modelem JSON na zbiorze
            treningowym. Korekty nie są uwzględniane.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            runReport.mutate({
              data: toRunF1ReportRequest(documentClassId, classVersion),
            });
          }}
        >
          {runReport.isError ? (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertTitle>Coś poszło nie tak</AlertTitle>
              <AlertDescription className="text-foreground">
                {toUserMessage(runReport.error)}
              </AlertDescription>
            </Alert>
          ) : null}

          {classesQuery.isError ? (
            <ErrorState
              error={classesQuery.error}
              onRetry={() => void classesQuery.refetch()}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <Label id={classLabelId}>Klasa dokumentu</Label>
              <Select
                items={classOptions}
                value={documentClassId}
                disabled={classesQuery.isPending || runReport.isPending}
                onValueChange={(value) => {
                  setDocumentClassId(value ?? ALL_CLASSES);
                  setClassVersion(ACTIVE_VERSION);
                }}
              >
                <SelectTrigger
                  className="w-full"
                  aria-labelledby={classLabelId}
                  aria-invalid={classError !== undefined}
                  aria-describedby={
                    classError !== undefined ? classErrorId : undefined
                  }
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {classOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {classError !== undefined ? (
                <p id={classErrorId} className="text-sm text-destructive">
                  {classError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {classesQuery.isPending
                    ? "Wczytywanie klas dokumentów…"
                    : "Bez wyboru klasy raport obejmie aktywne wersje wszystkich klas."}
                </p>
              )}
            </div>
          )}

          {documentClassId !== ALL_CLASSES ? (
            <div className="flex flex-col gap-2">
              <Label id={versionLabelId}>Wersja klasy</Label>
              <Select
                items={versionOptions}
                value={classVersion}
                disabled={runReport.isPending}
                onValueChange={(value) => {
                  setClassVersion(value ?? ACTIVE_VERSION);
                }}
              >
                <SelectTrigger
                  className="w-full"
                  aria-labelledby={versionLabelId}
                  aria-invalid={versionError !== undefined}
                  aria-describedby={
                    versionError !== undefined ? versionErrorId : undefined
                  }
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {versionOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {versionError !== undefined ? (
                <p id={versionErrorId} className="text-sm text-destructive">
                  {versionError}
                </p>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Anuluj
            </DialogClose>
            <Button type="submit" disabled={runReport.isPending}>
              {runReport.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              Uruchom raport F1
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
