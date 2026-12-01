import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert";
import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import type { LucideIcon } from "lucide-react";
import { AlertCircle, RotateCw } from "lucide-react";
import type { ReactNode } from "react";

import { toUserMessage } from "@/lib/api/client";

export function ErrorState({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <Alert
      variant="destructive"
      className={cn("max-w-180 gap-1 border-destructive px-4 py-4", className)}
    >
      <AlertCircle aria-hidden="true" />
      <AlertTitle className="text-base font-semibold">
        Coś poszło nie tak
      </AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3 text-foreground">
        <p>{toUserMessage(error)}</p>
        <Button variant="outline" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Spróbuj ponownie
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function EmptyState({
  icon: Icon,
  message,
  action,
  className,
}: {
  icon?: LucideIcon;
  message: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-lg border border-dashed border-border px-6 py-12 text-center",
        className
      )}
    >
      {Icon !== undefined ? (
        <Icon aria-hidden="true" className="size-8 text-muted-foreground" />
      ) : null}
      <p className="max-w-180 text-base text-foreground">{message}</p>
      {action}
    </div>
  );
}

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];

export function TableSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("w-full border-t border-border", className)}
    >
      <div className="grid h-10 grid-cols-3 items-center gap-6 bg-muted px-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="grid h-10 grid-cols-3 items-center gap-6 border-b border-border px-3"
        >
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
