import { Button } from "@workspace/ui/components/button";
import { Label } from "@workspace/ui/components/label";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Switch } from "@workspace/ui/components/switch";
import { Plus } from "lucide-react";
import Link from "next/link";

import { ErrorState } from "@/features/app-shell/page-states";
import type { DataClassResponse } from "@/lib/api/generated/model";

import type { DataClassDraft } from "./class-configuration";
import {
  addDataClassReference,
  patchDataClassReference,
  removeDataClassReference,
  selectableDataClasses,
} from "./class-configuration";

export function DataClassReferencesEditor({
  references,
  onChange,
  disabled,
  available,
  loadError,
  onRetry,
}: {
  references: readonly DataClassDraft[];
  onChange: (references: DataClassDraft[]) => void;
  disabled: boolean;
  available: readonly DataClassResponse[] | null;
  loadError: unknown;
  onRetry: () => void;
}) {
  const options =
    available === null ? [] : selectableDataClasses(available, references);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Klas danych nie zmienia się w próbie klasy.
      </p>
      {references.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Klasa nie używa żadnej klasy danych.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {references.map((reference) => (
            <li
              key={reference.dataClassId}
              className="flex flex-wrap items-center gap-4 py-2"
            >
              <span className="min-w-32 flex-1 text-sm font-semibold">
                {reference.name}
              </span>
              <Label className="flex items-center gap-2 text-sm font-normal">
                <Switch
                  checked={reference.repeatable}
                  disabled={disabled}
                  onCheckedChange={(checked) => {
                    onChange(
                      patchDataClassReference(
                        references,
                        reference.dataClassId,
                        {
                          repeatable: checked,
                        }
                      )
                    );
                  }}
                />
                Powtarzalne
              </Label>
              <Label className="flex items-center gap-2 text-sm font-normal">
                <Switch
                  checked={reference.required}
                  disabled={disabled}
                  onCheckedChange={(checked) => {
                    onChange(
                      patchDataClassReference(
                        references,
                        reference.dataClassId,
                        {
                          required: checked,
                        }
                      )
                    );
                  }}
                />
                Wymagane
              </Label>
              <Link
                href={`/data-classes/${reference.dataClassId}`}
                className="rounded-sm text-sm text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                Edytuj klasę danych
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Usuń klasę danych ${reference.name}`}
                disabled={disabled}
                onClick={() => {
                  onChange(
                    removeDataClassReference(references, reference.dataClassId)
                  );
                }}
              >
                Usuń
              </Button>
            </li>
          ))}
        </ul>
      )}
      {disabled ? null : loadError !== null ? (
        <ErrorState error={loadError} onRetry={onRetry} />
      ) : available === null ? (
        <Skeleton className="h-7 w-48" />
      ) : options.length === 0 ? null : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Dodaj klasę danych:
          </span>
          {options.map((dataClass) => (
            <Button
              key={dataClass.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onChange(addDataClassReference(references, dataClass));
              }}
            >
              <Plus aria-hidden="true" />
              {dataClass.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
