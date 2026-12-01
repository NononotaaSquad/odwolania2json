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
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Archive,
  Info,
  ListPlus,
  Loader2,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";
import { toast } from "sonner";

import { PageContent } from "@/features/app-shell/page-content";
import type { BreadcrumbEntry } from "@/features/app-shell/page-header";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { isApiError, toUserMessage } from "@/lib/api/client";
import {
  getGetDataClassQueryKey,
  getListDataClassesQueryKey,
  useDeleteDataClass,
  useGetDataClass,
  useUpdateDataClass,
} from "@/lib/api/generated/data-class-controller/data-class-controller";
import {
  getGetDocumentClassQueryKey,
  getListDocumentClassesQueryKey,
} from "@/lib/api/generated/document-class-controller/document-class-controller";
import type {
  DataClassResponse,
  DocumentClassReferenceResponse,
  FieldResponse,
} from "@/lib/api/generated/model";

import type { FieldDraft, FieldDraftPatch } from "./data-class-fields";
import {
  PARTY_ROLES_NOTE,
  createFieldDraft,
  dataClassStatusLabel,
  hasUnsavedChanges,
  isPartyDataClass,
  mapApiFieldErrors,
  mergeRowErrors,
  removeFieldDraft,
  saveConfirmationMessage,
  savedToastMessage,
  toFieldDrafts,
  toUpdateDataClassRequest,
  updateFieldDraft,
  validateFieldDrafts,
} from "./data-class-fields";
import { FieldsTableEditor } from "./fields-table-editor";

const DOCUMENT_CLASSES_CRUMB: BreadcrumbEntry = {
  label: "Klasy dokumentów",
  href: "/document-classes",
};

const TRIAL_NOTE = "Zmian klasy danych nie można sprawdzić w próbie klasy.";

export function DataClassView({ dataClassId }: { dataClassId: string }) {
  const query = useGetDataClass(dataClassId);

  if (query.isPending) {
    return (
      <>
        <PageHeader
          title="Klasa danych"
          breadcrumbs={[DOCUMENT_CLASSES_CRUMB, { label: "Klasa danych" }]}
        />
        <PageContent className="max-w-240" aria-busy="true">
          <Skeleton className="h-10 w-full max-w-180" />
          <TableSkeleton />
        </PageContent>
      </>
    );
  }

  if (query.isError) {
    return (
      <>
        <PageHeader
          title="Klasa danych"
          breadcrumbs={[DOCUMENT_CLASSES_CRUMB, { label: "Klasa danych" }]}
        />
        <PageContent>
          <ErrorState
            error={query.error}
            onRetry={() => {
              void query.refetch();
            }}
          />
        </PageContent>
      </>
    );
  }

  const dataClass = query.data.data;
  return <DataClassEditor key={dataClass.id} dataClass={dataClass} />;
}

function UsedInMeta({
  documentClasses,
}: {
  documentClasses: readonly DocumentClassReferenceResponse[];
}) {
  if (documentClasses.length === 0) {
    return <>Nie jest używana w żadnej klasie dokumentu.</>;
  }
  return (
    <>
      Używana w:{" "}
      {documentClasses.map((documentClass, index) => (
        <Fragment key={documentClass.id}>
          {index > 0 ? ", " : null}
          <Link
            href={`/document-classes/${documentClass.id}`}
            className="rounded-sm text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {documentClass.name}
          </Link>
        </Fragment>
      ))}
    </>
  );
}

function DataClassEditor({ dataClass }: { dataClass: DataClassResponse }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [baseline, setBaseline] = useState<readonly FieldResponse[]>(
    dataClass.fields
  );
  const [drafts, setDrafts] = useState<FieldDraft[]>(() =>
    toFieldDrafts(dataClass.fields)
  );
  const [showValidation, setShowValidation] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);

  const updateMutation = useUpdateDataClass();
  const deleteMutation = useDeleteDataClass();

  const isArchived = dataClass.status === "ARCHIVED";
  const dirty = hasUnsavedChanges(baseline, drafts);
  const validationErrors = validateFieldDrafts(drafts);
  const apiErrors = mapApiFieldErrors(
    isApiError(updateMutation.error) ? updateMutation.error.fieldErrors : [],
    drafts
  );
  const rowErrors = mergeRowErrors(
    validationErrors,
    apiErrors.rowErrors,
    showValidation
  );

  function clearSaveError() {
    if (updateMutation.isError) updateMutation.reset();
  }

  function handleChange(key: string, patch: FieldDraftPatch) {
    setDrafts((current) => updateFieldDraft(current, key, patch));
    clearSaveError();
  }

  function handleRemove(key: string) {
    setDrafts((current) => removeFieldDraft(current, key));
    clearSaveError();
  }

  function handleAdd() {
    setDrafts((current) => [...current, createFieldDraft(current)]);
    clearSaveError();
  }

  function handleSaveClick() {
    if (Object.keys(validationErrors).length > 0) {
      setShowValidation(true);
      return;
    }
    setSaveDialogOpen(true);
  }

  function invalidateAffected(
    documentClasses: readonly DocumentClassReferenceResponse[]
  ) {
    void queryClient.invalidateQueries({
      queryKey: getGetDataClassQueryKey(dataClass.id),
    });
    void queryClient.invalidateQueries({
      queryKey: getListDataClassesQueryKey(),
    });
    void queryClient.invalidateQueries({
      queryKey: getListDocumentClassesQueryKey(),
    });
    for (const documentClass of documentClasses) {
      void queryClient.invalidateQueries({
        queryKey: getGetDocumentClassQueryKey(documentClass.id),
      });
    }
  }

  function handleConfirmSave() {
    updateMutation.mutate(
      { id: dataClass.id, data: toUpdateDataClassRequest(drafts) },
      {
        onSuccess: (response) => {
          const saved = response.data;
          setBaseline(saved.fields);
          setDrafts(toFieldDrafts(saved.fields));
          setShowValidation(false);
          setSaveDialogOpen(false);
          toast.success(savedToastMessage(saved.name, saved.documentClasses));
          invalidateAffected(saved.documentClasses);
        },
        onError: () => {
          setSaveDialogOpen(false);
        },
      }
    );
  }

  function handleConfirmArchive() {
    deleteMutation.mutate(
      { id: dataClass.id },
      {
        onSuccess: () => {
          setArchiveDialogOpen(false);
          toast.success(`Zarchiwizowano klasę danych ${dataClass.name}.`);
          invalidateAffected(dataClass.documentClasses);
          router.push("/document-classes");
        },
        onError: (error) => {
          setArchiveDialogOpen(false);
          toast.error("Coś poszło nie tak", {
            description: toUserMessage(error),
          });
        },
      }
    );
  }

  const showSaveError =
    updateMutation.isError &&
    (apiErrors.formErrors.length > 0 ||
      Object.keys(apiErrors.rowErrors).length === 0);

  return (
    <>
      <PageHeader
        title={dataClass.name}
        breadcrumbs={[DOCUMENT_CLASSES_CRUMB, { label: dataClass.name }]}
        status={
          <Badge
            variant="outline"
            className={cn(
              isArchived
                ? "bg-muted text-muted-foreground"
                : "border-transparent bg-success-muted text-success"
            )}
          >
            {dataClassStatusLabel(dataClass.status)}
          </Badge>
        }
        meta={
          <>
            <UsedInMeta documentClasses={dataClass.documentClasses} />
            {dirty ? (
              <span className="font-semibold text-foreground">
                {" "}
                · Niezapisane zmiany
              </span>
            ) : null}
          </>
        }
        actions={
          isArchived ? undefined : (
            <>
              <Button
                disabled={!dirty || updateMutation.isPending}
                onClick={handleSaveClick}
              >
                {updateMutation.isPending ? (
                  <Loader2
                    data-icon="inline-start"
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Zapisz zmiany
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Więcej działań"
                    />
                  }
                >
                  <MoreHorizontal aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => {
                      setArchiveDialogOpen(true);
                    }}
                  >
                    <Archive aria-hidden="true" />
                    Archiwizuj klasę danych
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )
        }
      />
      <PageContent className="max-w-240">
        <Alert className="border-border bg-muted">
          <Info aria-hidden="true" />
          <AlertDescription className="text-foreground">
            {TRIAL_NOTE}
          </AlertDescription>
        </Alert>

        {isArchived ? (
          <p className="text-sm text-muted-foreground">
            Klasa danych jest zarchiwizowana. Nie jest używana dla nowych
            dokumentów i nie można jej edytować.
          </p>
        ) : null}

        {isPartyDataClass(dataClass.name) ? (
          <p className="text-sm text-muted-foreground">{PARTY_ROLES_NOTE}</p>
        ) : null}

        {showSaveError ? (
          <Alert
            variant="destructive"
            className="max-w-180 gap-1 border-destructive px-4 py-4"
          >
            <AlertCircle aria-hidden="true" />
            <AlertTitle className="text-base font-semibold">
              Coś poszło nie tak
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-1 text-foreground">
              <p>{toUserMessage(updateMutation.error)}</p>
              {apiErrors.formErrors.map((message, index) => (
                <p key={`${message}-${String(index)}`}>{message}</p>
              ))}
            </AlertDescription>
          </Alert>
        ) : null}

        {drafts.length === 0 ? (
          <EmptyState
            icon={ListPlus}
            message={
              isArchived
                ? "Ta klasa danych nie ma pól."
                : "Ta klasa danych nie ma jeszcze pól. Dodaj pole, aby klasy dokumentów mogły je odczytywać."
            }
            action={
              isArchived ? undefined : (
                <Button variant="outline" onClick={handleAdd}>
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  Dodaj pole
                </Button>
              )
            }
          />
        ) : (
          <div className="flex flex-col items-start gap-3">
            <FieldsTableEditor
              drafts={drafts}
              errors={rowErrors}
              readOnly={isArchived}
              onChange={handleChange}
              onRemove={handleRemove}
            />
            {isArchived ? null : (
              <Button variant="outline" onClick={handleAdd}>
                <Plus data-icon="inline-start" aria-hidden="true" />
                Dodaj pole
              </Button>
            )}
          </div>
        )}
      </PageContent>

      <AlertDialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Zapisać zmiany klasy danych?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              {saveConfirmationMessage(dataClass.documentClasses)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              disabled={updateMutation.isPending}
              onClick={handleConfirmSave}
            >
              {updateMutation.isPending ? (
                <Loader2
                  data-icon="inline-start"
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              Zapisz zmiany
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Zarchiwizować klasę danych {dataClass.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Klasa danych nie będzie używana dla nowych dokumentów. Dokumenty,
              które jej używały, zachowają ją.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmArchive}
            >
              {deleteMutation.isPending ? (
                <Loader2
                  data-icon="inline-start"
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              Archiwizuj klasę danych
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
