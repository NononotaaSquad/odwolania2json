import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import type { DocumentClassResponseStatus } from "@/lib/api/generated/model";

import {
  DOCUMENT_CLASS_STATUS_LABELS,
  formatDocumentClassStatus,
} from "./document-class-format";

const STATUS_CLASSES: Record<DocumentClassResponseStatus, string> = {
  DRAFT: "",
  ACTIVE: "border-transparent bg-success-muted text-success",
  ARCHIVED: "border-transparent bg-muted text-muted-foreground",
};

export function DocumentClassStatusBadge({
  status,
  classVersion,
  showVersion = false,
}: {
  status: DocumentClassResponseStatus;
  classVersion?: number | null;
  showVersion?: boolean;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-sm tabular-nums", STATUS_CLASSES[status])}
    >
      {showVersion
        ? formatDocumentClassStatus(status, classVersion)
        : DOCUMENT_CLASS_STATUS_LABELS[status]}
    </Badge>
  );
}
