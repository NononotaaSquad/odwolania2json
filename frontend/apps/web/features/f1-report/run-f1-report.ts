import type { ApiFieldError } from "@/lib/api/client";
import type {
  DocumentClassResponse,
  RunF1ReportRequest,
} from "@/lib/api/generated/model";

import { formatClassVersion } from "./f1-format";

export const ALL_CLASSES = "all";
export const ACTIVE_VERSION = "active";

export interface SelectOption {
  value: string;
  label: string;
}

export function documentClassOptions(
  documentClasses: readonly DocumentClassResponse[]
): SelectOption[] {
  const active = documentClasses
    .filter((documentClass) => documentClass.status === "ACTIVE")
    .sort((a, b) => a.name.localeCompare(b.name, "pl"))
    .map((documentClass) => ({
      value: documentClass.id,
      label: documentClass.name,
    }));
  return [{ value: ALL_CLASSES, label: "Wszystkie aktywne wersje" }, ...active];
}

// The contract has no list of past versions; versions run from v1 to the current one.
export function classVersionOptions(
  classVersion: number | null | undefined
): SelectOption[] {
  if (
    classVersion === null ||
    classVersion === undefined ||
    !Number.isInteger(classVersion) ||
    classVersion < 1
  ) {
    return [{ value: ACTIVE_VERSION, label: "Aktywna wersja" }];
  }
  const versions = Array.from(
    { length: classVersion },
    (_, index) => classVersion - index
  );
  return [
    {
      value: ACTIVE_VERSION,
      label: `Aktywna wersja (${formatClassVersion(classVersion)})`,
    },
    ...versions.map((version) => ({
      value: String(version),
      label: formatClassVersion(version),
    })),
  ];
}

export function toRunF1ReportRequest(
  documentClassId: string,
  classVersion: string
): RunF1ReportRequest {
  if (documentClassId === ALL_CLASSES || documentClassId.trim() === "") {
    return { documentClassId: null, classVersion: null };
  }
  const version = Number(classVersion);
  const validVersion =
    classVersion !== ACTIVE_VERSION && Number.isInteger(version) && version > 0;
  return { documentClassId, classVersion: validVersion ? version : null };
}

export function fieldErrorMessage(
  fieldErrors: readonly ApiFieldError[],
  field: string
): string | undefined {
  return fieldErrors.find((fieldError) => fieldError.field === field)?.message;
}
