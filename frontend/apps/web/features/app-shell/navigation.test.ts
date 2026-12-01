import { describe, expect, it } from "vitest";

import { NAV_ITEMS, findActiveNavItem, isNavItemActive } from "./navigation";

describe("isNavItemActive", () => {
  it("matches the exact route", () => {
    expect(isNavItemActive("/cases", "/cases")).toBe(true);
  });

  it("matches nested routes", () => {
    expect(isNavItemActive("/cases/abc-123", "/cases")).toBe(true);
    expect(isNavItemActive("/f1-reports/comparison", "/f1-reports")).toBe(true);
  });

  it("ignores a trailing slash", () => {
    expect(isNavItemActive("/cases/", "/cases")).toBe(true);
  });

  it("does not match a route that only shares a prefix", () => {
    expect(isNavItemActive("/cases-archive", "/cases")).toBe(false);
    expect(isNavItemActive("/document-classes", "/document")).toBe(false);
  });

  it("returns false for a missing or empty pathname", () => {
    expect(isNavItemActive(null, "/cases")).toBe(false);
    expect(isNavItemActive("", "/cases")).toBe(false);
  });

  it("does not mark any item on the root route", () => {
    expect(isNavItemActive("/", "/cases")).toBe(false);
  });
});

describe("findActiveNavItem", () => {
  it("keeps the demo order of the navigation", () => {
    expect(NAV_ITEMS.map((item) => item.key)).toEqual([
      "document-classes",
      "cases",
      "f1-reports",
    ]);
  });

  it("finds the item of a nested route", () => {
    expect(findActiveNavItem("/document-classes/new", NAV_ITEMS)?.key).toBe(
      "document-classes"
    );
  });

  it("marks Document Classes on a Data Class route only if it is nested", () => {
    expect(findActiveNavItem("/data-classes/1", NAV_ITEMS)).toBeUndefined();
  });

  it("returns undefined for an empty list", () => {
    expect(findActiveNavItem("/cases", [])).toBeUndefined();
  });

  it("returns undefined without a pathname", () => {
    expect(findActiveNavItem(null, NAV_ITEMS)).toBeUndefined();
  });
});
