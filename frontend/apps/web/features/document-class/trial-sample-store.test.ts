import { afterEach, describe, expect, it } from "vitest";

import {
  clearTrialSample,
  getTrialSample,
  setTrialSample,
} from "./trial-sample-store";

describe("trial sample store", () => {
  afterEach(() => {
    clearTrialSample();
  });

  it("returns the sample of the class it was kept for", () => {
    const file = new File(["%PDF"], "odpowiedz.pdf", {
      type: "application/pdf",
    });
    setTrialSample("dc-1", file);
    expect(getTrialSample("dc-1")).toBe(file);
  });

  it("returns nothing for another class or after clearing", () => {
    setTrialSample("dc-1", new File(["%PDF"], "a.pdf"));
    expect(getTrialSample("dc-2")).toBeNull();
    clearTrialSample();
    expect(getTrialSample("dc-1")).toBeNull();
  });

  it("keeps only the latest sample", () => {
    const second = new File(["%PDF"], "b.pdf");
    setTrialSample("dc-1", new File(["%PDF"], "a.pdf"));
    setTrialSample("dc-2", second);
    expect(getTrialSample("dc-1")).toBeNull();
    expect(getTrialSample("dc-2")).toBe(second);
  });
});
