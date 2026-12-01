"use client";

import { Button } from "@workspace/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { cn } from "@workspace/ui/lib/utils";
import type { ComponentProps } from "react";

type ReasonButtonProps = ComponentProps<typeof Button> & {
  disabledReason: string | null;
};

// A disabled button that still explains itself: it stays focusable and hoverable for its tooltip.
export function ReasonButton({
  disabledReason,
  children,
  className,
  ...props
}: ReasonButtonProps) {
  if (disabledReason === null) {
    return (
      <Button className={className} {...props}>
        {children}
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            {...props}
            disabled
            focusableWhenDisabled
            className={cn(
              "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
              className
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{disabledReason}</TooltipContent>
    </Tooltip>
  );
}
