import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import {
  getGetCaseQueryKey,
  getListCasesQueryKey,
  getListJsonExportsQueryKey,
} from "@/lib/api/generated/case-review-controller/case-review-controller";

export function useInvalidateCase(caseId: string): () => Promise<void> {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getGetCaseQueryKey(caseId) }),
      queryClient.invalidateQueries({
        queryKey: getListJsonExportsQueryKey(caseId),
      }),
      queryClient.invalidateQueries({ queryKey: getListCasesQueryKey() }),
    ]);
  }, [queryClient, caseId]);
}
