import type { Metadata } from "next";
import { Suspense } from "react";

import { CaseReviewSkeleton } from "@/features/case-review/case-review-skeleton";
import { CaseReviewView } from "@/features/case-review/case-review-view";

export const metadata: Metadata = {
  title: "Sprawa",
};

export default async function Page({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return (
    <Suspense fallback={<CaseReviewSkeleton />}>
      <CaseReviewView caseId={caseId} />
    </Suspense>
  );
}
