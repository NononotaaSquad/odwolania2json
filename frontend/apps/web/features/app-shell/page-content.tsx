import { cn } from "@workspace/ui/lib/utils";
import type { ReactNode } from "react";

export function PageContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full max-w-360 flex-col gap-6 px-6 py-6",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageSection({
  title,
  actions,
  children,
  className,
}: {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <SectionHeading>{title}</SectionHeading>
        {actions !== undefined ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function SectionHeading({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn("text-xl font-semibold text-primary", className)}>
      {children}
    </h2>
  );
}
