import type { Metadata } from "next";

import { F1ReportView } from "@/features/f1-report/f1-report-view";

export const metadata: Metadata = {
  title: "Raport F1",
};

export default async function Page({
  params,
}: {
  params: Promise<{ f1ReportId: string }>;
}) {
  const { f1ReportId } = await params;
  return <F1ReportView f1ReportId={f1ReportId} />;
}
