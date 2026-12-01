import { Label } from "@workspace/ui/components/label";
import { cn } from "@workspace/ui/lib/utils";
import type { ReactNode } from "react";

export function FormField({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint !== undefined ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
      {error !== undefined ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}
    </div>
  );
}

export function GeneralFormErrors({
  messages,
}: {
  messages: readonly string[];
}) {
  if (messages.length === 0) return null;
  return (
    <ul className="flex max-w-180 flex-col gap-1 border-l-2 border-destructive pl-3 text-sm text-destructive">
      {messages.map((message, index) => (
        <li key={`${String(index)}-${message}`}>{message}</li>
      ))}
    </ul>
  );
}
