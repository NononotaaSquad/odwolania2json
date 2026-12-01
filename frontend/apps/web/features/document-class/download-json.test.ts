import { describe, expect, it } from "vitest";

import { serializeJson } from "./download-json";

describe("serializeJson", () => {
  it("pretty-prints with two spaces and a final newline", () => {
    expect(serializeJson({ name: "Pełnomocnictwo", keyPhrases: [] })).toBe(
      '{\n  "name": "Pełnomocnictwo",\n  "keyPhrases": []\n}\n'
    );
  });

  it("serializes null and empty values", () => {
    expect(serializeJson(null)).toBe("null\n");
    expect(serializeJson([])).toBe("[]\n");
  });
});
