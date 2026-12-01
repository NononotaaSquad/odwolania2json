import type { Metadata } from "next";

import { parseComparisonParams } from "@/features/f1-report/f1-comparison";
import { F1ComparisonView } from "@/features/f1-report/f1-comparison-view";

export const metadata: Metadata = {
  title: "Porównanie wersji",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseComparisonParams(await searchParams);
  return <F1ComparisonView params={params} />;
}
