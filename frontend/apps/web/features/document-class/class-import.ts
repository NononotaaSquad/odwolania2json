import { z } from "zod";

import type {
  DataClassDifferenceResponse,
  ImportDocumentClassRequest,
} from "@/lib/api/generated/model";

const fieldSchema = z.object({
  id: z.string().nullable().optional(),
  name: z.string(),
  description: z.string(),
  valueType: z.enum(["TEXT", "DATE", "AMOUNT", "NIP"]),
  repeatable: z.boolean(),
  required: z.boolean(),
});

const classExportSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  keyPhrases: z.array(z.string()),
  fields: z.array(fieldSchema),
  dataClasses: z.array(
    z.object({
      name: z.string(),
      repeatable: z.boolean(),
      required: z.boolean(),
      fields: z.array(fieldSchema),
    })
  ),
});

export function parseClassExport(
  text: string
): ImportDocumentClassRequest | null {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  const parsed = classExportSchema.safeParse(json);
  return parsed.success ? parsed.data : null;
}

export function formatDataClassDifference(
  difference: DataClassDifferenceResponse
): string {
  return `Klasa danych ${difference.dataClassName} różni się polami: ${difference.differingFieldNames.join(", ")}.`;
}
