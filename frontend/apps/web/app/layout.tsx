import "@workspace/ui/globals.css";

import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import type { ReactNode } from "react";

// Imported for its side effect: the root layout is evaluated for every route,
// so a build without NEXT_PUBLIC_API_URL fails here, whatever the pages import.
import "@/lib/env";

import { AppShell } from "@/features/app-shell/app-shell";
import { PRODUCT_NAME } from "@/features/app-shell/navigation";

import { Providers } from "./providers";

const openSans = Open_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600", "700"],
  variable: "--font-open-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: PRODUCT_NAME,
    template: `%s | ${PRODUCT_NAME}`,
  },
  description:
    "Klasyfikacja dokumentów odwołań i ekstrakcja danych do JSON z weryfikacją przez analityka.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="pl" className={openSans.variable} suppressHydrationWarning>
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
