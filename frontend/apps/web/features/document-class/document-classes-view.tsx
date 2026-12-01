"use client";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Database, FileCog, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { KeyboardEvent, ReactNode } from "react";
import { useState } from "react";

import { PageContent, PageSection } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/features/app-shell/page-states";
import { useListDataClasses } from "@/lib/api/generated/data-class-controller/data-class-controller";
import { useListDocumentClasses } from "@/lib/api/generated/document-class-controller/document-class-controller";
import type {
  DataClassResponse,
  DocumentClassResponse,
} from "@/lib/api/generated/model";

import {
  countArchived,
  formatClassVersion,
  joinNames,
  previewKeyPhrases,
  visibleDocumentClasses,
} from "./document-class-format";
import { DocumentClassStatusBadge } from "./document-class-status-badge";
import { ImportClassDialog } from "./import-class-dialog";

const HEAD_CLASS = "text-xs font-semibold";

export function DocumentClassesView() {
  return (
    <>
      <PageHeader
        title="Klasy dokumentów"
        meta="Konfiguracja klasyfikacji i ekstrakcji. Zmiany nie wymagają zmiany kodu."
        actions={
          <>
            <Button
              render={<Link href="/document-classes/new" />}
              nativeButton={false}
            >
              <Plus aria-hidden="true" />
              Nowa klasa dokumentu
            </Button>
            <ImportClassDialog />
          </>
        }
      />
      <PageContent>
        <DocumentClassesSection />
        <DataClassesSection />
      </PageContent>
    </>
  );
}

function handleRowKeyDown(
  event: KeyboardEvent<HTMLTableRowElement>,
  open: () => void
) {
  if (event.target !== event.currentTarget) return;
  if (event.key === "Enter") {
    event.preventDefault();
    open();
    return;
  }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const sibling =
    event.key === "ArrowDown"
      ? event.currentTarget.nextElementSibling
      : event.currentTarget.previousElementSibling;
  if (sibling instanceof HTMLElement) {
    event.preventDefault();
    sibling.focus();
  }
}

function DocumentClassesSection() {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { data, isPending, isError, error, refetch } = useListDocumentClasses();

  let content: ReactNode;
  if (isPending) {
    content = <TableSkeleton />;
  } else if (isError) {
    content = (
      <ErrorState
        error={error}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  } else {
    const all = data.data;
    const rows = visibleDocumentClasses(all, showArchived);
    if (all.length === 0) {
      content = (
        <EmptyState
          icon={FileCog}
          message="Nie ma jeszcze żadnej klasy dokumentu. Utwórz pierwszą na podstawie przykładowego pliku PDF."
          action={
            <Button
              variant="outline"
              render={<Link href="/document-classes/new" />}
              nativeButton={false}
            >
              <Plus aria-hidden="true" />
              Nowa klasa dokumentu
            </Button>
          }
        />
      );
    } else if (rows.length === 0) {
      content = (
        <EmptyState
          icon={FileCog}
          message={`Wszystkie klasy dokumentów są zarchiwizowane (${String(countArchived(all))}). Włącz „Pokaż zarchiwizowane”, aby je zobaczyć.`}
        />
      );
    } else {
      content = (
        <DocumentClassesTable
          rows={rows}
          onOpen={(documentClassId) => {
            router.push(`/document-classes/${documentClassId}`);
          }}
        />
      );
    }
  }

  return (
    <PageSection
      title="Klasy dokumentów"
      actions={
        <Label className="flex items-center gap-2 text-sm font-normal">
          <Switch
            checked={showArchived}
            onCheckedChange={(checked) => {
              setShowArchived(checked);
            }}
          />
          Pokaż zarchiwizowane
        </Label>
      }
    >
      {content}
    </PageSection>
  );
}

function DocumentClassesTable({
  rows,
  onOpen,
}: {
  rows: readonly DocumentClassResponse[];
  onOpen: (documentClassId: string) => void;
}) {
  return (
    <Table>
      <TableHeader className="bg-muted">
        <TableRow className="hover:bg-muted">
          <TableHead className={HEAD_CLASS}>Nazwa</TableHead>
          <TableHead className={HEAD_CLASS}>Status</TableHead>
          <TableHead className={HEAD_CLASS}>Wersja</TableHead>
          <TableHead className={HEAD_CLASS}>Opis</TableHead>
          <TableHead className={HEAD_CLASS}>Frazy kluczowe</TableHead>
          <TableHead className={`${HEAD_CLASS} text-right`}>Pola</TableHead>
          <TableHead className={HEAD_CLASS}>Klasy danych</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((documentClass) => {
          const phrases = previewKeyPhrases(documentClass.keyPhrases);
          const open = () => {
            onOpen(documentClass.id);
          };
          return (
            <TableRow
              key={documentClass.id}
              tabIndex={0}
              className="h-10 cursor-pointer hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              onClick={open}
              onKeyDown={(event) => {
                handleRowKeyDown(event, open);
              }}
            >
              <TableCell>
                <Link
                  href={`/document-classes/${documentClass.id}`}
                  tabIndex={-1}
                  className="font-semibold text-primary hover:underline"
                  onClick={(event) => {
                    event.stopPropagation();
                  }}
                >
                  {documentClass.name}
                </Link>
              </TableCell>
              <TableCell>
                <DocumentClassStatusBadge status={documentClass.status} />
              </TableCell>
              <TableCell className="tabular-nums">
                {documentClass.status === "DRAFT"
                  ? "—"
                  : formatClassVersion(documentClass.classVersion)}
              </TableCell>
              <TableCell
                className="max-w-80 truncate text-muted-foreground"
                title={documentClass.description}
              >
                {documentClass.description === ""
                  ? "—"
                  : documentClass.description}
              </TableCell>
              <TableCell>
                {documentClass.keyPhrases.length === 0 ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <div className="flex items-center gap-1">
                    {phrases.shown.map((phrase) => (
                      <Badge
                        key={phrase}
                        variant="secondary"
                        className="max-w-48 truncate rounded-sm"
                      >
                        {phrase}
                      </Badge>
                    ))}
                    {phrases.hiddenCount > 0 ? (
                      <Badge
                        variant="outline"
                        className="rounded-sm tabular-nums"
                      >
                        +{String(phrases.hiddenCount)}
                      </Badge>
                    ) : null}
                  </div>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {documentClass.fields.length}
              </TableCell>
              <TableCell>
                {joinNames(
                  documentClass.dataClasses.map((reference) => reference.name)
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function DataClassesSection() {
  const { data, isPending, isError, error, refetch } = useListDataClasses();

  let content: ReactNode;
  if (isPending) {
    content = <TableSkeleton />;
  } else if (isError) {
    content = (
      <ErrorState
        error={error}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  } else if (data.data.length === 0) {
    content = (
      <EmptyState
        icon={Database}
        message="Nie ma jeszcze żadnej klasy danych. Klasy danych, takie jak Strona i Płatność, pojawią się tutaj, gdy zostaną skonfigurowane."
      />
    );
  } else {
    content = <DataClassesTable rows={data.data} />;
  }

  return <PageSection title="Klasy danych">{content}</PageSection>;
}

function DataClassesTable({ rows }: { rows: readonly DataClassResponse[] }) {
  return (
    <Table>
      <TableHeader className="bg-muted">
        <TableRow className="hover:bg-muted">
          <TableHead className={HEAD_CLASS}>Nazwa</TableHead>
          <TableHead className={HEAD_CLASS}>Pola</TableHead>
          <TableHead className={HEAD_CLASS}>Używana w</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((dataClass) => (
          <TableRow key={dataClass.id} className="h-10 hover:bg-accent">
            <TableCell>
              <div className="flex items-center gap-2">
                <Link
                  href={`/data-classes/${dataClass.id}`}
                  className="rounded-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  {dataClass.name}
                </Link>
                {dataClass.status === "ARCHIVED" ? (
                  <Badge
                    variant="outline"
                    className="rounded-sm border-transparent bg-muted text-muted-foreground"
                  >
                    Zarchiwizowana
                  </Badge>
                ) : null}
              </div>
            </TableCell>
            <TableCell className="whitespace-normal">
              {joinNames(dataClass.fields.map((field) => field.name))}
            </TableCell>
            <TableCell className="whitespace-normal">
              {joinNames(
                dataClass.documentClasses.map((reference) => reference.name)
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
