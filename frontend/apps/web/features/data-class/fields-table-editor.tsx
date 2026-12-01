"use client";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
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
import { Trash2 } from "lucide-react";

import type {
  FieldDraft,
  FieldDraftErrors,
  FieldDraftPatch,
} from "./data-class-fields";
import { VALUE_TYPE_OPTIONS, fieldLabel } from "./data-class-fields";

const HEAD_CLASS = "h-10 bg-muted px-3 text-xs font-semibold";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (message === undefined) return null;
  return (
    <p id={id} className="mt-1 text-xs whitespace-normal text-destructive">
      {message}
    </p>
  );
}

export function FieldsTableEditor({
  drafts,
  errors,
  readOnly,
  onChange,
  onRemove,
}: {
  drafts: readonly FieldDraft[];
  errors: Record<string, FieldDraftErrors>;
  readOnly: boolean;
  onChange: (key: string, patch: FieldDraftPatch) => void;
  onRemove: (key: string) => void;
}) {
  return (
    <Table className="tabular-nums">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={HEAD_CLASS}>Nazwa</TableHead>
          <TableHead className={HEAD_CLASS}>Opis</TableHead>
          <TableHead className={HEAD_CLASS}>Typ wartości</TableHead>
          <TableHead className={HEAD_CLASS}>Powtarzalne</TableHead>
          <TableHead className={HEAD_CLASS}>Wymagane</TableHead>
          {readOnly ? null : (
            <TableHead className={HEAD_CLASS}>
              <span className="sr-only">Działania</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {drafts.map((draft, index) => {
          const label = fieldLabel(draft, index);
          const rowErrors = errors[draft.key] ?? {};
          const nameErrorId = `field-${draft.key}-name-error`;
          const descriptionErrorId = `field-${draft.key}-description-error`;
          const valueTypeErrorId = `field-${draft.key}-value-type-error`;
          return (
            <TableRow key={draft.key} className="hover:bg-accent">
              <TableCell className="w-48 px-3 align-top">
                <Input
                  value={draft.name}
                  disabled={readOnly}
                  aria-label={`Nazwa: ${label}`}
                  aria-invalid={rowErrors.name !== undefined}
                  aria-describedby={
                    rowErrors.name === undefined ? undefined : nameErrorId
                  }
                  onChange={(event) => {
                    onChange(draft.key, { name: event.target.value });
                  }}
                />
                <FieldError id={nameErrorId} message={rowErrors.name} />
              </TableCell>
              <TableCell className="min-w-64 px-3 align-top whitespace-normal">
                <Textarea
                  rows={2}
                  value={draft.description}
                  disabled={readOnly}
                  className="min-h-0"
                  aria-label={`Opis: ${label}`}
                  aria-invalid={rowErrors.description !== undefined}
                  aria-describedby={
                    rowErrors.description === undefined
                      ? undefined
                      : descriptionErrorId
                  }
                  onChange={(event) => {
                    onChange(draft.key, { description: event.target.value });
                  }}
                />
                <FieldError
                  id={descriptionErrorId}
                  message={rowErrors.description}
                />
              </TableCell>
              <TableCell className="px-3 align-top">
                <Select
                  items={VALUE_TYPE_OPTIONS}
                  value={draft.valueType}
                  disabled={readOnly}
                  onValueChange={(value) => {
                    if (value !== null) {
                      onChange(draft.key, { valueType: value });
                    }
                  }}
                >
                  <SelectTrigger
                    className="w-28"
                    aria-label={`Typ wartości: ${label}`}
                    aria-invalid={rowErrors.valueType !== undefined}
                    aria-describedby={
                      rowErrors.valueType === undefined
                        ? undefined
                        : valueTypeErrorId
                    }
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VALUE_TYPE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError
                  id={valueTypeErrorId}
                  message={rowErrors.valueType}
                />
              </TableCell>
              <TableCell className="px-3 pt-4 align-top">
                <Switch
                  checked={draft.repeatable}
                  disabled={readOnly}
                  aria-label={`Powtarzalne: ${label}`}
                  onCheckedChange={(checked) => {
                    onChange(draft.key, { repeatable: checked });
                  }}
                />
                <FieldError
                  id={`field-${draft.key}-repeatable-error`}
                  message={rowErrors.repeatable}
                />
              </TableCell>
              <TableCell className="px-3 pt-4 align-top">
                <Switch
                  checked={draft.required}
                  disabled={readOnly}
                  aria-label={`Wymagane: ${label}`}
                  onCheckedChange={(checked) => {
                    onChange(draft.key, { required: checked });
                  }}
                />
                <FieldError
                  id={`field-${draft.key}-required-error`}
                  message={rowErrors.required}
                />
              </TableCell>
              {readOnly ? null : (
                <TableCell className="px-3 align-top">
                  <Button
                    variant="ghost"
                    aria-label={`Usuń pole ${label}`}
                    onClick={() => {
                      onRemove(draft.key);
                    }}
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                    Usuń
                  </Button>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
