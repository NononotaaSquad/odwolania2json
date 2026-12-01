import { Badge } from "@workspace/ui/components/badge";
import { Input } from "@workspace/ui/components/input";
import { Switch } from "@workspace/ui/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Textarea } from "@workspace/ui/components/textarea";
import { cn } from "@workspace/ui/lib/utils";

import { DecisionToggle } from "./decision-toggle";
import {
  formatAcceptedCount,
  VALUE_TYPE_LABELS,
} from "./document-class-format";
import type { SuggestionReview } from "./suggestion-review";
import {
  countAccepted,
  patchReviewedDataClass,
  patchReviewedField,
  setDecision,
} from "./suggestion-review";
import { ValueTypeSelect } from "./value-type-select";

const HEAD_CLASS = "text-xs font-semibold";

export function SuggestedFieldsTable({
  review,
  update,
}: {
  review: SuggestionReview;
  update: (change: (current: SuggestionReview) => SuggestionReview) => void;
}) {
  const { accepted, total } = countAccepted(review);

  if (total === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nie zaproponowano żadnych pól. Zaproponuj konfigurację na podstawie
        innego przykładowego dokumentu.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader className="bg-muted">
        <TableRow className="hover:bg-muted">
          <TableHead className={HEAD_CLASS}>Decyzja</TableHead>
          <TableHead className={HEAD_CLASS}>Nazwa</TableHead>
          <TableHead className={HEAD_CLASS}>Opis</TableHead>
          <TableHead className={HEAD_CLASS}>Typ wartości</TableHead>
          <TableHead className={HEAD_CLASS}>Powtarzalne</TableHead>
          <TableHead className={HEAD_CLASS}>Wymagane</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {review.fields.map((item) => {
          const isAccepted = item.decision === "accepted";
          const isRejected = item.decision === "rejected";
          const { field } = item;
          const label = field.name.trim() === "" ? "pole" : field.name;
          return (
            <TableRow
              key={item.key}
              className={cn(
                "align-top hover:bg-transparent",
                isRejected && "text-muted-foreground"
              )}
            >
              <TableCell>
                <DecisionToggle
                  label={`Decyzja: ${label}`}
                  value={item.decision}
                  onChange={(decision) => {
                    update((current) => ({
                      ...current,
                      fields: setDecision(current.fields, item.key, decision),
                    }));
                  }}
                />
              </TableCell>
              <TableCell className="min-w-40 whitespace-normal">
                {isAccepted ? (
                  <Input
                    aria-label={`Nazwa: ${label}`}
                    value={field.name}
                    onChange={(event) => {
                      const name = event.currentTarget.value;
                      update((current) => ({
                        ...current,
                        fields: patchReviewedField(current.fields, item.key, {
                          name,
                        }),
                      }));
                    }}
                  />
                ) : (
                  <span className={cn(isRejected && "line-through")}>
                    {field.name}
                  </span>
                )}
              </TableCell>
              <TableCell className="min-w-64 whitespace-normal">
                {isAccepted ? (
                  <Textarea
                    rows={2}
                    aria-label={`Opis: ${label}`}
                    value={field.description}
                    onChange={(event) => {
                      const description = event.currentTarget.value;
                      update((current) => ({
                        ...current,
                        fields: patchReviewedField(current.fields, item.key, {
                          description,
                        }),
                      }));
                    }}
                  />
                ) : (
                  <span className={cn(isRejected && "line-through")}>
                    {field.description === "" ? "—" : field.description}
                  </span>
                )}
              </TableCell>
              <TableCell>
                {isAccepted ? (
                  <ValueTypeSelect
                    label={`Typ wartości: ${label}`}
                    value={field.valueType}
                    onChange={(valueType) => {
                      update((current) => ({
                        ...current,
                        fields: patchReviewedField(current.fields, item.key, {
                          valueType,
                        }),
                      }));
                    }}
                  />
                ) : (
                  <span className={cn(isRejected && "line-through")}>
                    {VALUE_TYPE_LABELS[field.valueType]}
                  </span>
                )}
              </TableCell>
              <TableCell>
                <Switch
                  aria-label={`Powtarzalne: ${label}`}
                  checked={field.repeatable}
                  disabled={!isAccepted}
                  onCheckedChange={(checked) => {
                    update((current) => ({
                      ...current,
                      fields: patchReviewedField(current.fields, item.key, {
                        repeatable: checked,
                      }),
                    }));
                  }}
                />
              </TableCell>
              <TableCell>
                <Switch
                  aria-label={`Wymagane: ${label}`}
                  checked={field.required}
                  disabled={!isAccepted}
                  onCheckedChange={(checked) => {
                    update((current) => ({
                      ...current,
                      fields: patchReviewedField(current.fields, item.key, {
                        required: checked,
                      }),
                    }));
                  }}
                />
              </TableCell>
            </TableRow>
          );
        })}
        {review.dataClasses.map((item) => {
          const isAccepted = item.decision === "accepted";
          const isRejected = item.decision === "rejected";
          const { dataClass } = item;
          return (
            <TableRow
              key={item.key}
              className={cn(
                "align-top hover:bg-transparent",
                isRejected && "text-muted-foreground"
              )}
            >
              <TableCell>
                <DecisionToggle
                  label={`Decyzja: ${dataClass.name}`}
                  value={item.decision}
                  onChange={(decision) => {
                    update((current) => ({
                      ...current,
                      dataClasses: setDecision(
                        current.dataClasses,
                        item.key,
                        decision
                      ),
                    }));
                  }}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className={cn(isRejected && "line-through")}>
                    {dataClass.name}
                  </span>
                  <Badge variant="secondary" className="rounded-sm">
                    Klasa danych
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">—</TableCell>
              <TableCell className="text-muted-foreground">—</TableCell>
              <TableCell>
                <Switch
                  aria-label={`Powtarzalne: ${dataClass.name}`}
                  checked={dataClass.repeatable}
                  disabled={!isAccepted}
                  onCheckedChange={(checked) => {
                    update((current) => ({
                      ...current,
                      dataClasses: patchReviewedDataClass(
                        current.dataClasses,
                        item.key,
                        { repeatable: checked }
                      ),
                    }));
                  }}
                />
              </TableCell>
              <TableCell>
                <Switch
                  aria-label={`Wymagane: ${dataClass.name}`}
                  checked={dataClass.required}
                  disabled={!isAccepted}
                  onCheckedChange={(checked) => {
                    update((current) => ({
                      ...current,
                      dataClasses: patchReviewedDataClass(
                        current.dataClasses,
                        item.key,
                        { required: checked }
                      ),
                    }));
                  }}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter className="bg-transparent">
        <TableRow className="hover:bg-transparent">
          <TableCell
            colSpan={6}
            className="text-xs font-normal text-muted-foreground tabular-nums"
          >
            {formatAcceptedCount(accepted, total)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
