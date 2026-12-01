"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@workspace/ui/components/sidebar";
import type { LucideIcon } from "lucide-react";
import {
  ChartColumn,
  FileCog,
  FolderOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavItemKey } from "./navigation";
import {
  NAV_ITEMS,
  PRODUCT_NAME,
  PRODUCT_OWNER,
  isNavItemActive,
} from "./navigation";

const NAV_ICONS: Record<NavItemKey, LucideIcon> = {
  "document-classes": FileCog,
  cases: FolderOpen,
  "f1-reports": ChartColumn,
};

const ACTIVE_ITEM_CLASSES =
  "relative h-9 data-active:bg-transparent data-active:font-semibold data-active:text-sidebar-primary data-active:hover:bg-sidebar-accent data-active:hover:text-sidebar-primary data-active:before:absolute data-active:before:inset-y-1 data-active:before:left-0 data-active:before:w-[3px] data-active:before:rounded-full data-active:before:bg-sidebar-primary";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="gap-1 px-4 pt-6 pb-4 group-data-[collapsible=icon]:hidden">
        <Link
          href="/"
          className="rounded-sm text-base font-bold text-sidebar-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2"
        >
          {PRODUCT_NAME}
        </Link>
        <span className="text-xs text-muted-foreground">{PRODUCT_OWNER}</span>
        <span aria-hidden="true" className="mt-2 h-0.5 w-16 bg-brand-rule" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Nawigacja główna">
              <SidebarMenu className="gap-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = NAV_ICONS[item.key];
                  const active = isNavItemActive(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.key}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.label}
                        className={ACTIVE_ITEM_CLASSES}
                        render={
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                          />
                        }
                      >
                        <Icon aria-hidden="true" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarCollapseButton />
      </SidebarFooter>
    </Sidebar>
  );
}

function SidebarCollapseButton() {
  const { open, isMobile, toggleSidebar } = useSidebar();
  if (isMobile) return null;

  const label = open ? "Zwiń menu" : "Rozwiń menu";
  const Icon = open ? PanelLeftClose : PanelLeftOpen;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip={label}
          className="text-muted-foreground"
          onClick={toggleSidebar}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
