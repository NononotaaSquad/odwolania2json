import type { Metadata } from "next";

import { DocumentClassEditorView } from "@/features/document-class/document-class-editor-view";

export const metadata: Metadata = {
  title: "Klasa dokumentu",
};

export default async function Page({
  params,
}: {
  params: Promise<{ documentClassId: string }>;
}) {
  const { documentClassId } = await params;
  return (
    <DocumentClassEditorView
      key={documentClassId}
      documentClassId={documentClassId}
    />
  );
}
