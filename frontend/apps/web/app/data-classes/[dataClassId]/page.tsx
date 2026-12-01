import type { Metadata } from "next";

import { DataClassView } from "@/features/data-class/data-class-view";

export const metadata: Metadata = {
  title: "Klasa danych",
};

export default async function Page({
  params,
}: {
  params: Promise<{ dataClassId: string }>;
}) {
  const { dataClassId } = await params;
  return <DataClassView dataClassId={dataClassId} />;
}
