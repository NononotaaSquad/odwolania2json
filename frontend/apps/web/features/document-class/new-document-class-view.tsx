"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Textarea } from "@workspace/ui/components/textarea";
import { cn } from "@workspace/ui/lib/utils";
import {
  Check,
  LoaderCircle,
  Plus,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { toast } from "sonner";

import { PageContent, PageSection } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import { ErrorState } from "@/features/app-shell/page-states";
import { getListDataClassesQueryKey } from "@/lib/api/generated/data-class-controller/data-class-controller";
import {
  getListDocumentClassesQueryKey,
  useCreateDocumentClass,
  useSuggestDocumentClass,
} from "@/lib/api/generated/document-class-controller/document-class-controller";
import type { MatchingDocumentClassResponse } from "@/lib/api/generated/model";

import { DecisionToggle } from "./decision-toggle";
import { formatQuote } from "./document-class-format";
import { groupFieldErrors } from "./form-errors";
import { FormField, GeneralFormErrors } from "./form-field";
import { SuggestedFieldsTable } from "./suggested-fields-table";
import type {
  Decision,
  ReviewedKeyPhrase,
  SuggestionReview,
} from "./suggestion-review";
import {
  addReviewedKeyPhrase,
  canSaveDraft,
  editDescription,
  reviewFromSuggestion,
  setDecision,
  toCreateRequest,
} from "./suggestion-review";
import { setTrialSample } from "./trial-sample-store";
import { useSlowHint } from "./use-slow-hint";

const SLOW_HINT_DELAY_MS = 20_000;

export function NewDocumentClassView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputId = useId();
  const nameId = useId();
  const descriptionId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [review, setReview] = useState<SuggestionReview | null>(null);
  const [matching, setMatching] =
    useState<MatchingDocumentClassResponse | null>(null);
  const suggestMutation = useSuggestDocumentClass();
  const createMutation = useCreateDocumentClass();
  const isSlow = useSlowHint(
    suggestMutation.isPending,
    suggestMutation.submittedAt,
    SLOW_HINT_DELAY_MS
  );
  const formErrors = groupFieldErrors(createMutation.error, [
    "name",
    "description",
  ]);
  const saveEnabled = canSaveDraft(name, review) && !createMutation.isPending;

  function updateReview(
    change: (current: SuggestionReview) => SuggestionReview
  ) {
    setReview((current) => (current === null ? null : change(current)));
  }

  function suggest() {
    if (file === null) return;
    createMutation.reset();
    suggestMutation.mutate(
      { data: { file } },
      {
        onSuccess: (response) => {
          setReview(reviewFromSuggestion(response.data));
          setMatching(response.data.matchingDocumentClass ?? null);
        },
      }
    );
  }

  function save() {
    if (review === null) return;
    const sample = file;
    createMutation.mutate(
      { data: toCreateRequest(name, review) },
      {
        onSuccess: (response) => {
          const created = response.data;
          if (sample !== null) setTrialSample(created.id, sample);
          void queryClient.invalidateQueries({
            queryKey: getListDocumentClassesQueryKey(),
          });
          void queryClient.invalidateQueries({
            queryKey: getListDataClassesQueryKey(),
          });
          toast.success(`Zapisano wersję roboczą ${created.name}`);
          router.push(`/document-classes/${created.id}`);
        },
      }
    );
  }

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Klasy dokumentów", href: "/document-classes" },
          { label: "Nowa" },
        ]}
        title="Nowa klasa dokumentu"
        actions={
          <Button disabled={!saveEnabled} onClick={save}>
            {createMutation.isPending ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : null}
            Zapisz wersję roboczą
          </Button>
        }
      />
      <PageContent>
        <PageSection title="Przykładowy dokument">
          <div className="flex max-w-180 flex-wrap items-end gap-3">
            <div className="flex min-w-64 flex-1 flex-col gap-2">
              <Label htmlFor={fileInputId}>Plik PDF</Label>
              <Input
                id={fileInputId}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => {
                  setFile(event.currentTarget.files?.[0] ?? null);
                }}
              />
            </div>
            <Button
              variant="outline"
              disabled={file === null || suggestMutation.isPending}
              onClick={suggest}
            >
              {suggestMutation.isPending ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles aria-hidden="true" />
              )}
              Zaproponuj konfigurację
            </Button>
          </div>
          <p className="max-w-180 text-xs text-muted-foreground">
            Propozycja opisu, fraz kluczowych i pól powstaje z jednego
            przykładowego dokumentu. Zapisane zostanie tylko to, co
            zaakceptujesz.
          </p>
        </PageSection>

        <div aria-live="polite" className="flex flex-col gap-6">
          {suggestMutation.isPending ? (
            <SuggestionSkeleton isSlow={isSlow} />
          ) : suggestMutation.isError ? (
            <ErrorState error={suggestMutation.error} onRetry={suggest} />
          ) : review === null ? (
            <p className="max-w-180 text-sm text-muted-foreground">
              Wybierz przykładowy plik PDF i kliknij „Zaproponuj konfigurację”.
              Propozycja pojawi się poniżej.
            </p>
          ) : (
            <>
              {matching !== null ? (
                <MatchingClassAlert matching={matching} />
              ) : null}
              {createMutation.isError && !formErrors.isValidationError ? (
                <ErrorState error={createMutation.error} onRetry={save} />
              ) : null}
              <GeneralFormErrors messages={formErrors.general} />

              <PageSection title="Nazwa i opis">
                <div className="flex max-w-180 flex-col gap-4">
                  <FormField
                    id={nameId}
                    label="Nazwa klasy"
                    error={formErrors.byField.name}
                  >
                    <Input
                      id={nameId}
                      value={name}
                      aria-invalid={formErrors.byField.name !== undefined}
                      onChange={(event) => {
                        setName(event.currentTarget.value);
                      }}
                    />
                  </FormField>
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Label htmlFor={descriptionId}>Proponowany opis</Label>
                      <DecisionToggle
                        label="Decyzja o opisie"
                        value={review.descriptionDecision}
                        onChange={(decision) => {
                          updateReview((current) => ({
                            ...current,
                            descriptionDecision: decision,
                          }));
                        }}
                      />
                    </div>
                    <Textarea
                      id={descriptionId}
                      rows={4}
                      value={review.description}
                      aria-invalid={
                        formErrors.byField.description !== undefined
                      }
                      className={cn(
                        "text-base",
                        review.descriptionDecision === "rejected" &&
                          "text-muted-foreground line-through"
                      )}
                      onChange={(event) => {
                        const description = event.currentTarget.value;
                        updateReview((current) =>
                          editDescription(current, description)
                        );
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      Edycja opisu oznacza jego akceptację.
                    </p>
                    {formErrors.byField.description !== undefined ? (
                      <p className="text-sm text-destructive">
                        {formErrors.byField.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              </PageSection>

              <PageSection title="Proponowane frazy kluczowe">
                <KeyPhraseReviewer
                  phrases={review.keyPhrases}
                  onDecision={(key, decision) => {
                    updateReview((current) => ({
                      ...current,
                      keyPhrases: setDecision(
                        current.keyPhrases,
                        key,
                        decision
                      ),
                    }));
                  }}
                  onAdd={(phrase) => {
                    updateReview((current) => ({
                      ...current,
                      keyPhrases: addReviewedKeyPhrase(
                        current.keyPhrases,
                        phrase
                      ),
                    }));
                  }}
                />
              </PageSection>

              <PageSection title="Proponowane pola">
                <SuggestedFieldsTable review={review} update={updateReview} />
                {canSaveDraft(name, review) ? null : (
                  <p className="text-xs text-muted-foreground">
                    Aby zapisać wersję roboczą, podaj nazwę klasy, zaakceptuj
                    opis i co najmniej jedno pole lub klasę danych.
                  </p>
                )}
              </PageSection>
            </>
          )}
        </div>
      </PageContent>
    </>
  );
}

function MatchingClassAlert({
  matching,
}: {
  matching: MatchingDocumentClassResponse;
}) {
  return (
    <Alert className="max-w-180 border-warning/40 bg-warning-muted text-warning">
      <TriangleAlert aria-hidden="true" />
      <AlertTitle className="font-semibold">
        Ten dokument pasuje do aktywnej klasy {matching.name}.
      </AlertTitle>
      <AlertDescription className="flex flex-col gap-2 text-foreground">
        <p>{matching.classificationReason}</p>
        <p>
          Proponowane pola są gotowe poniżej. Zdecyduj, czy tworzyć nową klasę.
        </p>
        <Link
          href={`/document-classes/${matching.documentClassId}`}
          className="self-start rounded-sm text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          Otwórz klasę {matching.name}
        </Link>
      </AlertDescription>
    </Alert>
  );
}

function KeyPhraseReviewer({
  phrases,
  onDecision,
  onAdd,
}: {
  phrases: readonly ReviewedKeyPhrase[];
  onDecision: (key: string, decision: Decision) => void;
  onAdd: (phrase: string) => void;
}) {
  const inputId = useId();
  const [draft, setDraft] = useState("");

  function add() {
    onAdd(draft);
    setDraft("");
  }

  return (
    <div className="flex max-w-180 flex-col gap-3">
      {phrases.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nie zaproponowano fraz kluczowych. Możesz dodać własną.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {phrases.map((item) => {
            const isAccepted = item.decision === "accepted";
            const isRejected = item.decision === "rejected";
            return (
              <li
                key={item.key}
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-sm border pr-1 pl-2 text-sm",
                  isAccepted
                    ? "border-transparent bg-secondary text-secondary-foreground"
                    : "border-border",
                  isRejected && "text-muted-foreground"
                )}
              >
                <span className={cn(isRejected && "line-through")}>
                  {formatQuote(item.phrase)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Akceptuj frazę ${item.phrase}`}
                  aria-pressed={isAccepted}
                  className={cn(isAccepted && "text-success")}
                  onClick={() => {
                    onDecision(item.key, isAccepted ? null : "accepted");
                  }}
                >
                  <Check aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Odrzuć frazę ${item.phrase}`}
                  aria-pressed={isRejected}
                  className={cn(isRejected && "text-destructive")}
                  onClick={() => {
                    onDecision(item.key, isRejected ? null : "rejected");
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>Nowa fraza kluczowa</Label>
        <div className="flex gap-2">
          <Input
            id={inputId}
            value={draft}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                add();
              }
            }}
          />
          <Button
            variant="outline"
            disabled={draft.trim() === ""}
            onClick={add}
          >
            <Plus aria-hidden="true" />
            Dodaj frazę
          </Button>
        </div>
      </div>
    </div>
  );
}

function SuggestionSkeleton({ isSlow }: { isSlow: boolean }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-foreground">Analiza przykładu…</p>
        {isSlow ? (
          <p className="text-sm text-muted-foreground">
            Trwa dłużej niż zwykle.
          </p>
        ) : null}
      </div>
      <div aria-hidden="true" className="flex max-w-180 flex-col gap-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton className="h-6 w-56" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-8 w-32" />
        </div>
      </div>
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton className="h-6 w-48" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="grid h-10 grid-cols-4 items-center gap-6">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
