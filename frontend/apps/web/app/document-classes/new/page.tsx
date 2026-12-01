import type { Metadata } from "next";

import { NewDocumentClassView } from "@/features/document-class/new-document-class-view";

export const metadata: Metadata = {
  title: "Nowa klasa dokumentu",
};

export default function Page() {
  return <NewDocumentClassView />;
}
