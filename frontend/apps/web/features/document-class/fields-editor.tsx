import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Switch } from "@workspace/ui/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Textarea } from "@workspace/ui/components/textarea";
import { Plus } from "lucide-react";

import type { FieldDraft, FieldPatch } from "./class-configuration";
import {
  createFieldDraft,
  patchField,
  removeField,
} from "./class-configuration";
import { ValueTypeSelect } from "./value-type-select";

export function FieldsEditor({
  fields,
  onChange,
  disabled,
  errors,
}: {
  fields: readonly FieldDraft[];
  onChange: (fields: FieldDraft[]) => void;
  disabled: boolean;
  errors: Readonly<Record<string, string>>;
}) {
  function patch(key: string, change: FieldPatch) {
    onChange(patchField(fields, key, change));
  }

  function add() {
    const key = crypto.randomUUID();
    onChange([...fields, createFieldDraft(key)]);
  }

  return (
    <div className="flex flex-col gap-3">
      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Klasa nie ma jeszcze własnych pól. Dodaj pole, aby określić, co
          wyodrębniać.
        </p>
      ) : (
        <Table className="min-w-150">
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-muted">
              <TableHead className="text-xs font-semibold">Nazwa</TableHead>
              <TableHead className="text-xs font-semibold">Opis</TableHead>
              <TableHead className="text-xs font-semibold">
                Typ wartości
              </TableHead>
              <TableHead className="text-xs font-semibold">
                Powtarzalne
              </TableHead>
              <TableHead className="text-xs font-semibold">Wymagane</TableHead>
              <TableHead>
                <span className="sr-only">Działania</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => {
              const position = String(index + 1);
              const nameError = errors[`fields[${String(index)}].name`];
              const descriptionError =
                errors[`fields[${String(index)}].description`];
              return (
                <TableRow
                  key={field.key}
                  className="align-top hover:bg-transparent"
                >
                  <TableCell className="w-40 whitespace-normal">
                    <Input
                      aria-label={`Nazwa pola ${position}`}
                      value={field.name}
                      disabled={disabled}
                      aria-invalid={nameError !== undefined}
                      onChange={(event) => {
                        patch(field.key, { name: event.currentTarget.value });
                      }}
                    />
                    {nameError !== undefined ? (
                      <p className="mt-1 text-xs text-destructive">
                        {nameError}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="min-w-56 whitespace-normal">
                    <Textarea
                      rows={2}
                      aria-label={`Opis pola ${position}`}
                      value={field.description}
                      disabled={disabled}
                      aria-invalid={descriptionError !== undefined}
                      onChange={(event) => {
                        patch(field.key, {
                          description: event.currentTarget.value,
                        });
                      }}
                    />
                    {descriptionError !== undefined ? (
                      <p className="mt-1 text-xs text-destructive">
                        {descriptionError}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <ValueTypeSelect
                      label={`Typ wartości pola ${position}`}
                      value={field.valueType}
                      disabled={disabled}
                      onChange={(valueType) => {
                        patch(field.key, { valueType });
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      aria-label={`Powtarzalne, pole ${position}`}
                      checked={field.repeatable}
                      disabled={disabled}
                      onCheckedChange={(checked) => {
                        patch(field.key, { repeatable: checked });
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      aria-label={`Wymagane, pole ${position}`}
                      checked={field.required}
                      disabled={disabled}
                      onCheckedChange={(checked) => {
                        patch(field.key, { required: checked });
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Usuń pole ${position}`}
                      disabled={disabled}
                      onClick={() => {
                        onChange(removeField(fields, field.key));
                      }}
                    >
                      Usuń
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {disabled ? null : (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={add}
        >
          <Plus aria-hidden="true" />
          Dodaj pole
        </Button>
      )}
    </div>
  );
}
