"use client";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";
import { AlertTriangle, Loader2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import type {
  CaseResponseStatus,
  DocumentResponseStatus,
} from "@/lib/api/generated/model";

import type { StatusTone } from "./case-format";
import {
  CASE_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  caseStatusTone,
  documentStatusTone,
} from "./case-format";

const TONE_CLASSES: Record<StatusTone, string> = {
  processing: "",
  neutral: "",
  warning: "border-transparent bg-warning-muted text-warning",
  success: "border-transparent bg-success-muted text-success",
  destructive: "",
};

export function ToneBadge({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Badge
      variant={tone === "destructive" ? "destructive" : "outline"}
      className={cn(TONE_CLASSES[tone], className)}
    >
      {children}
    </Badge>
  );
}

export function WarningBadge({ children }: { children: ReactNode }) {
  return (
    <ToneBadge tone="warning">
      <AlertTriangle aria-hidden="true" />
      {children}
    </ToneBadge>
  );
}

function StatusBadge({ tone, label }: { tone: StatusTone; label: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={label}
        className="inline-flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: reduceMotion === true ? 0 : 0.15,
          ease: "easeOut",
        }}
      >
        <ToneBadge tone={tone}>
          {tone === "processing" ? (
            <Loader2 aria-hidden="true" className="motion-safe:animate-spin" />
          ) : null}
          {label}
        </ToneBadge>
      </motion.span>
    </AnimatePresence>
  );
}

export function CaseStatusBadge({ status }: { status: CaseResponseStatus }) {
  return (
    <StatusBadge
      tone={caseStatusTone(status)}
      label={CASE_STATUS_LABELS[status]}
    />
  );
}

export function DocumentStatusBadge({
  status,
}: {
  status: DocumentResponseStatus;
}) {
  return (
    <StatusBadge
      tone={documentStatusTone(status)}
      label={DOCUMENT_STATUS_LABELS[status]}
    />
  );
}
