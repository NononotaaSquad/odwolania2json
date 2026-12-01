import { isApiError } from "@/lib/api/client";

export interface FormErrors {
  byField: Record<string, string>;
  general: string[];
  isValidationError: boolean;
}

export const NO_FORM_ERRORS: FormErrors = {
  byField: {},
  general: [],
  isValidationError: false,
};

// Splits a 400's fieldErrors into those shown next to a known input and the rest.
export function groupFieldErrors(
  error: unknown,
  knownFields: readonly string[]
): FormErrors {
  if (
    !isApiError(error) ||
    error.httpStatus !== 400 ||
    error.fieldErrors.length === 0
  ) {
    return NO_FORM_ERRORS;
  }

  const known = new Set(knownFields);
  const byField: Record<string, string> = {};
  const general: string[] = [];
  for (const fieldError of error.fieldErrors) {
    if (fieldError.field !== null && known.has(fieldError.field)) {
      const existing = byField[fieldError.field];
      byField[fieldError.field] =
        existing === undefined
          ? fieldError.message
          : `${existing} ${fieldError.message}`;
    } else {
      general.push(fieldError.message);
    }
  }
  return { byField, general, isValidationError: true };
}
