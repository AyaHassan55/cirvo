
import * as React from "react";

import { cn } from "@/lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  wrapperClassName?: string;
}

function Input({
  className,
  type = "text",
  startIcon,
  endIcon,
  wrapperClassName,
  ...props
}: InputProps) {
  return (
    <div
      className={cn(
        "relative flex w-full items-center",
        wrapperClassName,
      )}
    >
      {startIcon && (
        <span className="absolute inset-s-3 z-10 flex items-center justify-center text-muted-foreground">
          {startIcon}
        </span>
      )}

      <input
        type={type}
        data-slot="input"
        className={cn(
          "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors",
          "placeholder:text-muted-foreground",
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
          startIcon && "ps-10",
          endIcon && "pe-10",
          className,
        )}
        {...props}
      />

      {endIcon && (
        <span className="absolute inset-e-3 z-10 flex items-center justify-center text-muted-foreground">
          {endIcon}
        </span>
      )}
    </div>
  );
}

export { Input };
export type { InputProps };
