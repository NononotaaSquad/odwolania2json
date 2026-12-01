import { Button } from "@workspace/ui/components/button";
import type { Metadata } from "next";
import Link from "next/link";

import { PageContent } from "@/features/app-shell/page-content";
import { PageHeader } from "@/features/app-shell/page-header";

export const metadata: Metadata = {
  title: "Nie znaleziono strony",
};

export default function NotFound() {
  return (
    <>
      <PageHeader
        title="Nie znaleziono strony"
        meta="Adres jest nieprawidłowy albo strona została przeniesiona."
      />
      <PageContent>
        <p className="max-w-180 text-base">
          Strona, której szukasz, nie istnieje. Wybierz ekran z menu po lewej
          stronie lub wróć na stronę główną.
        </p>
        <Button
          className="self-start"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Wróć na stronę główną
        </Button>
      </PageContent>
    </>
  );
}
