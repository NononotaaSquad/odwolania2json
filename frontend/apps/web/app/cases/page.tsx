import type { Metadata } from "next";

import { CasesView } from "@/features/case-review/cases-view";

export const metadata: Metadata = {
  title: "Sprawy",
};

export default function Page() {
  return <CasesView />;
}
