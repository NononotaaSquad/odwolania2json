import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { LoaderCircle, Upload } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { ErrorState } from "@/features/app-shell/page-states";
import { getListDataClassesQueryKey } from "@/lib/api/generated/data-class-controller/data-class-controller";
import {
  getListDocumentClassesQueryKey,
  useImportDocumentClass,
} from "@/lib/api/generated/document-class-controller/document-class-controller";

import { formatDataClassDifference, parseClassExport } from "./class-import";

export function ImportClassDialog() {
  const fileInputId = useId();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [invalidFile, setInvalidFile] = useState(false);
  const importMutation = useImportDocumentClass();

  function reset() {
    setFile(null);
    setInvalidFile(false);
    importMutation.reset();
  }

  async function importClass() {
    if (file === null) return;
    const request = parseClassExport(await file.text());
    if (request === null) {
      setInvalidFile(true);
      return;
    }
    importMutation.mutate(
      { data: request },
      {
        onSuccess: (response) => {
          const { documentClass, dataClassDifferences } = response.data;
          void queryClient.invalidateQueries({
            queryKey: getListDocumentClassesQueryKey(),
          });
          void queryClient.invalidateQueries({
            queryKey: getListDataClassesQueryKey(),
          });
          toast.success(`Zaimportowano klasę ${documentClass.name}`, {
            description:
              dataClassDifferences.length === 0 ? undefined : (
                <ul className="flex flex-col gap-1">
                  {dataClassDifferences.map((difference) => (
                    <li key={difference.dataClassName}>
                      {formatDataClassDifference(difference)}
                    </li>
                  ))}
                </ul>
              ),
          });
          setOpen(false);
          reset();
        },
      }
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <Upload aria-hidden="true" />
        Importuj klasę
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Importuj klasę</DialogTitle>
          <DialogDescription>
            Wybierz plik JSON z eksportem klasy dokumentu.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor={fileInputId}>Plik eksportu klasy</Label>
          <Input
            id={fileInputId}
            type="file"
            accept="application/json,.json"
            aria-invalid={invalidFile}
            onChange={(event) => {
              setFile(event.currentTarget.files?.[0] ?? null);
              setInvalidFile(false);
              importMutation.reset();
            }}
          />
          {invalidFile ? (
            <p className="text-sm text-destructive">
              Plik nie jest prawidłowym eksportem klasy dokumentu.
            </p>
          ) : null}
        </div>
        {importMutation.isError ? (
          <ErrorState
            error={importMutation.error}
            onRetry={() => {
              void importClass();
            }}
          />
        ) : null}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Anuluj
          </DialogClose>
          <Button
            disabled={file === null || importMutation.isPending}
            onClick={() => {
              void importClass();
            }}
          >
            {importMutation.isPending ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : null}
            Importuj
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
