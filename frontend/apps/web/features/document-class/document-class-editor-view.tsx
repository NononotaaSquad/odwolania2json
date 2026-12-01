"use client";

import { useQueryClient } from "@tanstack/react-query";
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
import { Input } from "@workspace/ui/components/input";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  Archive,
  Download,
  Ellipsis,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { toast } from "sonner";

import { PageContent, SectionHeading } from "@/features/app-shell/page-content";
import type { BreadcrumbEntry } from "@/features/app-shell/page-header";
import { PageHeader } from "@/features/app-shell/page-header";
import { ErrorState } from "@/features/app-shell/page-states";
import { toUserMessage } from "@/lib/api/client";
import {
  getListDataClassesQueryKey,
  useListDataClasses,
} from "@/lib/api/generated/data-class-controller/data-class-controller";
import {
  getGetDocumentClassQueryKey,
  getListDocumentClassesQueryKey,
  useActivateDocumentClass,
  useDeleteDocumentClass,
  useExportDocumentClass,
  useGetDocumentClass,
  useUpdateDocumentClass,
} from "@/lib/api/generated/document-class-controller/document-class-controller";
import type { DocumentClassResponse } from "@/lib/api/generated/model";

import type { ClassConfiguration } from "./class-configuration";
import {
  configurationFieldPaths,
  configurationFromDocumentClass,
  isConfigurationDirty,
  toConfigurationRequest,
} from "./class-configuration";
import { ClassTrialPanel } from "./class-trial-panel";
import { DataClassReferencesEditor } from "./data-class-references-editor";
import {
  classExportFileName,
  formatClassVersion,
  nextClassVersion,
} from "./document-class-format";
import { DocumentClassStatusBadge } from "./document-class-status-badge";
import { downloadJson } from "./download-json";
import { FieldsEditor } from "./fields-editor";
import { groupFieldErrors } from "./form-errors";
import { FormField, GeneralFormErrors } from "./form-field";
import { KeyPhraseEditor } from "./key-phrase-editor";
import { requiredFieldNames } from "./trial-diff";

const LIST_BREADCRUMB: BreadcrumbEntry = {
  label: "Klasy dokumentów",
  href: "/document-classes",
};

const EDITOR_GRID = "grid gap-6 xl:grid-cols-[640px_minmax(400px,1fr)]";

type EditorAction = "draft" | "version" | "activate";

export function DocumentClassEditorView({
  documentClassId,
}: {
  documentClassId: string;
}) {
  const { data, isPending, isError, error, refetch } =
    useGetDocumentClass(documentClassId);

  if (isPending) {
    return (
      <>
        <PageHeader
          breadcrumbs={[LIST_BREADCRUMB, { label: "Klasa dokumentu" }]}
          title="Klasa dokumentu"
        />
        <PageContent>
          <EditorSkeleton />
        </PageContent>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <PageHeader
          breadcrumbs={[LIST_BREADCRUMB, { label: "Klasa dokumentu" }]}
          title="Klasa dokumentu"
        />
        <PageContent>
          <ErrorState
            error={error}
            onRetry={() => {
              void refetch();
            }}
          />
        </PageContent>
      </>
    );
  }

  return <DocumentClassEditor documentClass={data.data} />;
}

function DocumentClassEditor({
  documentClass,
}: {
  documentClass: DocumentClassResponse;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const nameId = useId();
  const descriptionId = useId();
  const keyPhraseId = useId();
  const [edited, setEdited] = useState<ClassConfiguration | null>(null);
  const [lastAction, setLastAction] = useState<EditorAction | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dataClassesQuery = useListDataClasses();
  const updateMutation = useUpdateDocumentClass();
  const activateMutation = useActivateDocumentClass();
  const deleteMutation = useDeleteDocumentClass();
  const exportQuery = useExportDocumentClass(documentClass.id, {
    query: { enabled: false },
  });

  const { id, status, name } = documentClass;
  const saved = configurationFromDocumentClass(documentClass);
  const configuration = edited ?? saved;
  const dirty = edited !== null && isConfigurationDirty(saved, edited);
  const editable = status !== "ARCHIVED";
  const isDraft = status === "DRAFT";
  const busy =
    updateMutation.isPending ||
    activateMutation.isPending ||
    deleteMutation.isPending;
  const request = toConfigurationRequest(configuration);
  const nextVersion = formatClassVersion(
    nextClassVersion(documentClass.classVersion)
  );
  const formErrors = groupFieldErrors(
    updateMutation.error,
    configurationFieldPaths(configuration)
  );
  const actionError =
    updateMutation.isError && !formErrors.isValidationError
      ? updateMutation.error
      : activateMutation.isError
        ? activateMutation.error
        : null;

  function update(change: (current: ClassConfiguration) => ClassConfiguration) {
    setEdited((current) => change(current ?? saved));
  }

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getGetDocumentClassQueryKey(id),
      }),
      queryClient.invalidateQueries({
        queryKey: getListDocumentClassesQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getListDataClassesQueryKey(),
      }),
    ]);
    setEdited(null);
  }

  async function saveConfiguration(): Promise<DocumentClassResponse | null> {
    try {
      const response = await updateMutation.mutateAsync({ id, data: request });
      return response.data;
    } catch {
      return null;
    }
  }

  async function activateClass(): Promise<DocumentClassResponse | null> {
    try {
      const response = await activateMutation.mutateAsync({ id });
      return response.data;
    } catch {
      return null;
    }
  }

  async function saveDraft() {
    const updated = await saveConfiguration();
    if (updated === null) return;
    await refresh();
    toast.success("Zapisano wersję roboczą");
  }

  async function saveVersion() {
    const updated = await saveConfiguration();
    if (updated === null) return;
    await refresh();
    const version = formatClassVersion(
      updated.classVersion ?? nextClassVersion(documentClass.classVersion)
    );
    toast.success(
      `Zapisano ${version}. Przetworzone dokumenty zachowują poprzednią wersję.`
    );
  }

  async function activate() {
    if (dirty) {
      const updated = await saveConfiguration();
      if (updated === null) return;
    }
    const activated = await activateClass();
    if (activated === null) return;
    await refresh();
    toast.success(
      `Klasa ${activated.name} jest aktywna jako ${formatClassVersion(activated.classVersion ?? 1)}`
    );
  }

  function run(action: EditorAction) {
    setLastAction(action);
    updateMutation.reset();
    activateMutation.reset();
    if (action === "draft") void saveDraft();
    else if (action === "version") void saveVersion();
    else void activate();
  }

  async function remove() {
    try {
      await deleteMutation.mutateAsync({ id });
    } catch {
      return;
    }
    setConfirmOpen(false);
    if (isDraft) {
      void queryClient.invalidateQueries({
        queryKey: getListDocumentClassesQueryKey(),
      });
      void queryClient.invalidateQueries({
        queryKey: getListDataClassesQueryKey(),
      });
      toast.success(`Usunięto wersję roboczą ${name}`);
      router.push("/document-classes");
      return;
    }
    await refresh();
    toast.success(`Zarchiwizowano klasę ${name}`);
  }

  async function exportClass() {
    const result = await exportQuery.refetch();
    if (result.isError) {
      toast.error(toUserMessage(result.error));
      return;
    }
    if (result.data === undefined) return;
    const fileName = classExportFileName(result.data.data.name);
    downloadJson(fileName, result.data.data);
    toast.success(`Pobrano ${fileName}`);
  }

  const spinner = <LoaderCircle className="animate-spin" aria-hidden="true" />;

  const actions = (
    <>
      {isDraft ? (
        <Button
          disabled={busy}
          onClick={() => {
            run("activate");
          }}
        >
          {busy && lastAction === "activate" ? spinner : null}
          Aktywuj klasę
        </Button>
      ) : null}
      {status === "ACTIVE" ? (
        <Button
          disabled={!dirty || busy}
          onClick={() => {
            run("version");
          }}
        >
          {busy && lastAction === "version" ? spinner : null}
          Zapisz jako {nextVersion}
        </Button>
      ) : null}
      {isDraft ? (
        <Button
          variant="outline"
          disabled={!dirty || busy}
          onClick={() => {
            run("draft");
          }}
        >
          {busy && lastAction === "draft" ? spinner : null}
          Zapisz wersję roboczą
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="icon" aria-label="Więcej działań" />
          }
        >
          <Ellipsis aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            onClick={() => {
              void exportClass();
            }}
          >
            <Download aria-hidden="true" />
            Eksportuj klasę
          </DropdownMenuItem>
          {isDraft ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setConfirmOpen(true);
              }}
            >
              <Trash2 aria-hidden="true" />
              Usuń wersję roboczą
            </DropdownMenuItem>
          ) : null}
          {status === "ACTIVE" ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setConfirmOpen(true);
              }}
            >
              <Archive aria-hidden="true" />
              Archiwizuj klasę
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const meta = (
    <span className="flex flex-wrap gap-x-3">
      {isDraft ? (
        <span>Wersja robocza nie jest używana do klasyfikacji spraw.</span>
      ) : null}
      {status === "ARCHIVED" ? (
        <span>Konfiguracja zarchiwizowanej klasy jest tylko do odczytu.</span>
      ) : null}
      {dirty ? (
        <span className="font-semibold text-warning">Niezapisane zmiany</span>
      ) : null}
    </span>
  );

  return (
    <>
      <PageHeader
        breadcrumbs={[LIST_BREADCRUMB, { label: name }]}
        title={name}
        status={
          <DocumentClassStatusBadge
            status={status}
            classVersion={documentClass.classVersion}
            showVersion
          />
        }
        meta={meta}
        actions={actions}
      />
      <PageContent>
        {actionError !== null ? (
          <ErrorState
            error={actionError}
            onRetry={() => {
              run(lastAction ?? (isDraft ? "draft" : "version"));
            }}
          />
        ) : null}
        <GeneralFormErrors messages={formErrors.general} />
        <div className={EDITOR_GRID}>
          <form
            aria-label="Konfiguracja klasy dokumentu"
            className="flex min-w-0 flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <FormField
              id={nameId}
              label="Nazwa"
              error={formErrors.byField.name}
            >
              <Input
                id={nameId}
                value={configuration.name}
                disabled={!editable}
                aria-invalid={formErrors.byField.name !== undefined}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  update((current) => ({ ...current, name: value }));
                }}
              />
            </FormField>
            <FormField
              id={descriptionId}
              label="Opis"
              hint="Główna podstawa klasyfikacji."
              error={formErrors.byField.description}
            >
              <Textarea
                id={descriptionId}
                rows={4}
                className="text-base"
                value={configuration.description}
                disabled={!editable}
                aria-invalid={formErrors.byField.description !== undefined}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  update((current) => ({ ...current, description: value }));
                }}
              />
            </FormField>
            <FormField
              id={keyPhraseId}
              label="Frazy kluczowe"
              hint="Wskazówka do klasyfikacji; opis ma pierwszeństwo."
            >
              <KeyPhraseEditor
                id={keyPhraseId}
                phrases={configuration.keyPhrases}
                disabled={!editable}
                onChange={(keyPhrases) => {
                  update((current) => ({ ...current, keyPhrases }));
                }}
              />
            </FormField>
            <section className="flex flex-col gap-3">
              <SectionHeading>Pola</SectionHeading>
              <FieldsEditor
                fields={configuration.fields}
                disabled={!editable}
                errors={formErrors.byField}
                onChange={(fields) => {
                  update((current) => ({ ...current, fields }));
                }}
              />
            </section>
            <section className="flex flex-col gap-3">
              <SectionHeading>Klasy danych</SectionHeading>
              <DataClassReferencesEditor
                references={configuration.dataClasses}
                disabled={!editable}
                available={dataClassesQuery.data?.data ?? null}
                loadError={
                  dataClassesQuery.isError ? dataClassesQuery.error : null
                }
                onRetry={() => {
                  void dataClassesQuery.refetch();
                }}
                onChange={(dataClasses) => {
                  update((current) => ({ ...current, dataClasses }));
                }}
              />
            </section>
          </form>
          <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">
            <ClassTrialPanel
              documentClassId={id}
              configuration={request}
              requiredNames={requiredFieldNames(request.fields)}
            />
          </div>
        </div>
      </PageContent>
      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) deleteMutation.reset();
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isDraft ? "Usunąć wersję roboczą?" : "Zarchiwizować klasę?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isDraft
                ? `Wersja robocza ${name} zostanie usunięta.`
                : `Klasa ${name} zostanie zarchiwizowana. Przetworzone dokumenty zachowają swoją wersję.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteMutation.isError ? (
            <ErrorState
              error={deleteMutation.error}
              onRetry={() => {
                void remove();
              }}
            />
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                void remove();
              }}
            >
              {deleteMutation.isPending ? spinner : null}
              {isDraft ? "Usuń wersję roboczą" : "Archiwizuj klasę"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function EditorSkeleton() {
  return (
    <>
      <p className="sr-only" aria-live="polite">
        Wczytywanie klasy dokumentu…
      </p>
      <div aria-hidden="true" className={EDITOR_GRID}>
        <div className="flex flex-col gap-6">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className={item === 1 ? "h-24 w-full" : "h-8 w-full"} />
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    </>
  );
}
