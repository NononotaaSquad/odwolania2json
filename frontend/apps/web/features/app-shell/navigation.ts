import type { Route } from "next";

export const PRODUCT_NAME = "Odwołania2json";
export const PRODUCT_OWNER = "Urząd Zamówień Publicznych";

export type NavItemKey = "document-classes" | "cases" | "f1-reports";

export interface NavItem {
  key: NavItemKey;
  label: string;
  href: Route;
}

// The screens land in their own sessions; typedRoutes only knows routes that already exist.
export const NAV_ITEMS: readonly NavItem[] = [
  {
    key: "document-classes",
    label: "Klasy dokumentów",
    href: "/document-classes",
  },
  { key: "cases", label: "Sprawy", href: "/cases" },
  { key: "f1-reports", label: "Raporty F1", href: "/f1-reports" },
];

export function isNavItemActive(
  pathname: string | null,
  href: string
): boolean {
  if (pathname === null || pathname === "") return false;
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return path === href || path.startsWith(`${href}/`);
}

export function findActiveNavItem(
  pathname: string | null,
  items: readonly NavItem[]
): NavItem | undefined {
  return items.find((item) => isNavItemActive(pathname, item.href));
}
