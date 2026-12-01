"use client";

import { Button } from "@workspace/ui/components/button";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Download, FileJson } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, ErrorState } from "@/features/app-shell/page-states";
import { useListJsonExports } from "@/lib/api/generated/case-review-controller/case-review-controller";
import type { JsonExportResponse } from "@/lib/api/generated/model";

import { JSON_FILE_FORMS, formatCount } from "./case-format";
import { findJsonExport, formatJsonContent } from "./case-review";

export function downloadJsonExport(jsonExport: JsonExportResponse) {
  const blob = new Blob([formatJsonContent(jsonExport.content)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = jsonExport.fileName;
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}

export function JsonExportTab({
  caseId,
  documentId,
}: {
  caseId: string;
  documentId: string;
}) {
  const exportsQuery = useListJsonExports(caseId);

  if (exportsQuery.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  if (exportsQuery.isError) {
    return (
      <ErrorState
        error={exportsQuery.error}
        onRetry={() => {
          void exportsQuery.refetch();
        }}
      />
    );
  }

  const jsonExport = findJsonExport(exportsQuery.data.data, documentId);

  if (jsonExport === undefined) {
    return (
      <EmptyState
        icon={FileJson}
        message="Eksport JSON tego dokumentu nie jest jeszcze dostępny."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Eksport zawiera tylko pola oczekiwanego modelu JSON, z uwzględnieniem
          korekt.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            downloadJsonExport(jsonExport);
            toast.success(`Pobrano ${formatCount(1, JSON_FILE_FORMS)}`);
          }}
        >
          <Download aria-hidden="true" />
          Pobierz {jsonExport.fileName}
        </Button>
      </div>
      <ScrollArea className="h-120 rounded-md border border-border bg-muted">
        <pre className="p-4 font-mono text-[13px] leading-5 text-foreground">
          {formatJsonContent(jsonExport.content)}
        </pre>
      </ScrollArea>
    </div>
  );
}
