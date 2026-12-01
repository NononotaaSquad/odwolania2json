import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb";
import { cn } from "@workspace/ui/lib/utils";
import type { Route } from "next";
import Link from "next/link";
import { Fragment } from "react";
import type { ReactNode } from "react";

export interface BreadcrumbEntry {
  label: string;
  href?: Route;
}

export interface PageHeaderProps {
  title: ReactNode;
  breadcrumbs?: readonly BreadcrumbEntry[];
  status?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  breadcrumbs,
  status,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-2 border-b border-border px-6 pt-6 pb-4",
        className
      )}
    >
      {breadcrumbs !== undefined && breadcrumbs.length > 0 ? (
        <Breadcrumb aria-label="Ścieżka nawigacji">
          <BreadcrumbList className="text-xs">
            {breadcrumbs.map((entry, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Fragment key={`${entry.label}-${String(index)}`}>
                  <BreadcrumbItem>
                    {entry.href !== undefined && !isLast ? (
                      <BreadcrumbLink
                        className="rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                        render={<Link href={entry.href} />}
                      >
                        {entry.label}
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{entry.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {isLast ? null : <BreadcrumbSeparator />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            {status}
          </div>
          {meta !== undefined ? (
            <div className="text-xs text-muted-foreground">{meta}</div>
          ) : null}
        </div>
        {actions !== undefined ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
