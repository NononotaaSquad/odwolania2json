"use client";

import { Button } from "@workspace/ui/components/button";
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@workspace/ui/components/sidebar";
import { Menu } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useState, useSyncExternalStore } from "react";

import { AppSidebar } from "./app-sidebar";
import { PRODUCT_NAME } from "./navigation";

const WIDE_QUERY = "(min-width: 1280px)";

const SHELL_STYLE: CSSProperties & Record<"--sidebar-width", string> = {
  "--sidebar-width": "15rem",
};

function subscribeToWidth(onChange: () => void) {
  const media = window.matchMedia(WIDE_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function useIsWide() {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const isWide = useIsWide();
  const [choice, setChoice] = useState<{
    wide: boolean;
    open: boolean;
  } | null>(null);
  // A manual toggle holds only for the breakpoint it was made at.
  const open = choice !== null && choice.wide === isWide ? choice.open : isWide;

  return (
    <SidebarProvider
      open={open}
      onOpenChange={(next) => {
        setChoice({ wide: isWide, open: next });
      }}
      style={SHELL_STYLE}
    >
      <a
        href="#main-content"
        className="sr-only rounded-sm bg-background px-3 py-2 text-sm font-semibold text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:ring-2 focus:ring-ring"
      >
        Przejdź do treści
      </a>
      <AppSidebar />
      <SidebarInset id="main-content" tabIndex={-1} className="min-w-0">
        <MobileTopBar />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

function MobileTopBar() {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="flex h-12 items-center gap-2 border-b border-border px-4 md:hidden">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Otwórz menu"
        onClick={toggleSidebar}
      >
        <Menu aria-hidden="true" />
      </Button>
      <span className="text-base font-bold">{PRODUCT_NAME}</span>
    </div>
  );
}
