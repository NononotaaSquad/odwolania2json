import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/client";

import { groupFieldErrors } from "./form-errors";

function validationError(
  fieldErrors: { field: string | null; message: string }[]
) {
  return new ApiError({
    httpStatus: 400,
    message: "Nieprawidłowe dane.",
    statusName: "400 BAD_REQUEST",
    fieldErrors,
  });
}

describe("groupFieldErrors", () => {
  it("puts known fields next to their inputs and the rest above the form", () => {
    const errors = groupFieldErrors(
      validationError([
        { field: "name", message: "Nazwa jest wymagana." },
        { field: null, message: "Klasa musi mieć co najmniej jedno pole." },
        { field: "fields[0].valueType", message: "Nieznany typ wartości." },
      ]),
      ["name", "description"]
    );
    expect(errors.isValidationError).toBe(true);
    expect(errors.byField).toEqual({ name: "Nazwa jest wymagana." });
    expect(errors.general).toEqual([
      "Klasa musi mieć co najmniej jedno pole.",
      "Nieznany typ wartości.",
    ]);
  });

  it("joins several messages for one field", () => {
    const errors = groupFieldErrors(
      validationError([
        { field: "name", message: "Nazwa jest wymagana." },
        { field: "name", message: "Nazwa jest za krótka." },
      ]),
      ["name"]
    );
    expect(errors.byField.name).toBe(
      "Nazwa jest wymagana. Nazwa jest za krótka."
    );
  });

  it("returns nothing for other errors", () => {
    const conflict = new ApiError({
      httpStatus: 409,
      message: "Klasa o tej nazwie już istnieje.",
      statusName: "409 CONFLICT",
    });
    expect(groupFieldErrors(conflict, ["name"]).isValidationError).toBe(false);
    expect(
      groupFieldErrors(new Error("network"), ["name"]).isValidationError
    ).toBe(false);
    expect(groupFieldErrors(null, ["name"]).general).toEqual([]);
  });

  it("returns nothing for a 400 without field errors", () => {
    expect(
      groupFieldErrors(validationError([]), ["name"]).isValidationError
    ).toBe(false);
  });
});
