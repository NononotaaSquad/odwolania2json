import type { Metadata } from "next";

import { F1ReportsView } from "@/features/f1-report/f1-reports-view";

export const metadata: Metadata = {
  title: "Raporty F1",
};

export default function Page() {
  return <F1ReportsView />;
}
