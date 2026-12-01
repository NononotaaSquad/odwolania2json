"use client";

import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { FileText, Upload, X } from "lucide-react";
import { useId, useRef, useState } from "react";

import { formatFileSize } from "./case-format";
import { fileKey, sourceFileRejection } from "./case-list";

export function CaseUploadZone({
  files,
  rowErrors,
  disabled,
  onAddFiles,
  onRemoveFile,
}: {
  files: readonly File[];
  rowErrors: ReadonlyMap<string, string>;
  disabled: boolean;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (key: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const headingId = useId();
  const inputId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="sr-only">
        Nowa sprawa
      </h2>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => {
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (disabled) return;
          onAddFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex min-h-30 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input bg-card px-6 py-6 text-center text-card-foreground transition-colors",
          dragging && "border-primary bg-accent"
        )}
      >
        <Upload aria-hidden="true" className="size-6 text-muted-foreground" />
        <p className="text-sm">
          Przeciągnij pliki PDF jednej sprawy lub wybierz je z dysku
        </p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          tabIndex={-1}
          aria-label="Pliki PDF sprawy"
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            const selected = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = "";
            onAddFiles(selected);
          }}
        />
        <Button
          variant="outline"
          disabled={disabled}
          onClick={() => {
            inputRef.current?.click();
          }}
        >
          Wybierz pliki
        </Button>
      </div>

      {files.length > 0 ? (
        <ul className="flex flex-col border-t border-border">
          {files.map((file) => {
            const key = fileKey(file);
            const reason =
              sourceFileRejection(file) ?? rowErrors.get(file.name);
            return (
              <li
                key={key}
                className="flex min-h-10 items-center gap-3 border-b border-border px-3 py-2 text-sm"
              >
                <FileText
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate">{file.name}</span>
                  {reason !== undefined ? (
                    <span className="text-xs text-destructive">{reason}</span>
                  ) : null}
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {formatFileSize(file.size)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Usuń plik ${file.name}`}
                  disabled={disabled}
                  onClick={() => {
                    onRemoveFile(key);
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Jedno wgranie tworzy jedną sprawę. Limit: 20 MB i 100 stron na plik.
      </p>
    </section>
  );
}
