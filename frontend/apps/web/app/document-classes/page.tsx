import type { Metadata } from "next";

import { DocumentClassesView } from "@/features/document-class/document-classes-view";

export const metadata: Metadata = {
  title: "Klasy dokumentów",
};

export default function Page() {
  return <DocumentClassesView />;
}
