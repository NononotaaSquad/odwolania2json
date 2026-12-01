"use client";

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
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { AlertCircle, Loader2, SplitSquareVertical } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { isApiError, toUserMessage } from "@/lib/api/client";
import { useCreateDocument } from "@/lib/api/generated/case-review-controller/case-review-controller";
import { useListDocumentClasses } from "@/lib/api/generated/document-class-controller/document-class-controller";
import type { CaseResponse } from "@/lib/api/generated/model";

import type {
  SplitDocumentErrors,
  SplitDocumentField,
  SplitDocumentFormValues,
} from "./case-review";
import {
  SPLIT_DOCUMENT_FIELDS,
  UNKNOWN_CLASS_LABEL,
  UNKNOWN_CLASS_VALUE,
  documentClassOptions,
  emptySplitDocumentForm,
  fieldErrorMessage,
  generalErrorMessages,
  parseSplitDocumentForm,
} from "./case-review";
import { ReasonButton } from "./reason-button";
import { useInvalidateCase } from "./use-invalidate-case";

export function SplitDocumentDialog({
  reviewedCase,
  lockReason,
}: {
  reviewedCase: CaseResponse;
  lockReason: string | null;
}) {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<SplitDocumentFormValues>(() =>
    emptySplitDocumentForm(reviewedCase.sourceFiles)
  );
  const [clientErrors, setClientErrors] = useState<SplitDocumentErrors>({});
  const invalidate = useInvalidateCase(reviewedCase.id);
  const classesQuery = useListDocumentClasses(
    { status: "ACTIVE" },
    { query: { enabled: open } }
  );
  const createDocument = useCreateDocument({
    mutation: {
      onSuccess: () => {
        setOpen(false);
        void invalidate();
        toast.success("Wydzielono dokument");
      },
    },
  });

  const serverFieldErrors = isApiError(createDocument.error)
    ? createDocument.error.fieldErrors
    : [];
  const generalErrors = createDocument.isError
    ? serverFieldErrors.length === 0
      ? [toUserMessage(createDocument.error)]
      : generalErrorMessages(serverFieldErrors, SPLIT_DOCUMENT_FIELDS)
    : [];
  const classOptions = [
    ...documentClassOptions(classesQuery.data?.data ?? [], null),
    { value: UNKNOWN_CLASS_VALUE, label: UNKNOWN_CLASS_LABEL },
  ];
  const sourceFileOptions = reviewedCase.sourceFiles.map((sourceFile) => ({
    value: sourceFile.id,
    label: sourceFile.fileName,
  }));

  function errorFor(field: SplitDocumentField): string | null {
    return clientErrors[field] ?? fieldErrorMessage(serverFieldErrors, field);
  }

  function update(field: keyof SplitDocumentFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit() {
    const result = parseSplitDocumentForm(values, reviewedCase.sourceFiles);
    if (!result.ok) {
      setClientErrors(result.errors);
      return;
    }
    setClientErrors({});
    createDocument.mutate({ id: reviewedCase.id, data: result.request });
  }

  return (
    <>
      <ReasonButton
        variant="outline"
        disabledReason={lockReason}
        onClick={() => {
          setValues(emptySplitDocumentForm(reviewedCase.sourceFiles));
          setClientErrors({});
          createDocument.reset();
          setOpen(true);
        }}
      >
        <SplitSquareVertical aria-hidden="true" />
        Wydziel dokument
      </ReasonButton>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Wydziel dokument
            </DialogTitle>
            <DialogDescription>
              Wskaż zakres stron pliku źródłowego, który tworzy osobny dokument.
            </DialogDescription>
          </DialogHeader>
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            {generalErrors.length > 0 ? (
              <Alert variant="destructive" className="border-destructive">
                <AlertCircle aria-hidden="true" />
                <AlertTitle className="font-semibold">
                  Coś poszło nie tak
                </AlertTitle>
                <AlertDescription className="text-foreground">
                  {generalErrors.map((message) => (
                    <p key={message}>{message}</p>
                  ))}
                </AlertDescription>
              </Alert>
            ) : null}

            <SelectField
              id={`${formId}-source-file`}
              label="Plik źródłowy"
              items={sourceFileOptions}
              value={values.sourceFileId}
              error={errorFor("sourceFileId")}
              onChange={(value) => {
                update("sourceFileId", value);
              }}
            />

            <div className="grid grid-cols-2 gap-3">
              <PageField
                id={`${formId}-first-page`}
                label="Od strony"
                value={values.firstPage}
                error={errorFor("firstPage")}
                onChange={(value) => {
                  update("firstPage", value);
                }}
              />
              <PageField
                id={`${formId}-last-page`}
                label="Do strony"
                value={values.lastPage}
                error={errorFor("lastPage")}
                onChange={(value) => {
                  update("lastPage", value);
                }}
              />
            </div>

            <SelectField
              id={`${formId}-document-class`}
              label="Klasa dokumentu"
              items={classOptions}
              value={values.documentClassId}
              error={errorFor("documentClassId")}
              onChange={(value) => {
                update("documentClassId", value);
              }}
            />

            <DialogFooter>
              <DialogClose render={<Button variant="outline" type="button" />}>
                Anuluj
              </DialogClose>
              <Button type="submit" disabled={createDocument.isPending}>
                {createDocument.isPending ? (
                  <Loader2
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                ) : null}
                Wydziel dokument
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PageField({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        value={value}
        aria-invalid={error !== null}
        aria-describedby={error !== null ? `${id}-error` : undefined}
        className="tabular-nums"
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
      {error !== null ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  items,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  items: { value: string; label: string }[];
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label id={`${id}-label`}>{label}</Label>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        <SelectTrigger
          aria-labelledby={`${id}-label`}
          aria-invalid={error !== null}
          aria-describedby={error !== null ? `${id}-error` : undefined}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error !== null ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
