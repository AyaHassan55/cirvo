
import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

interface InputProps extends React.ComponentProps<"input"> {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  wrapperClassName?: string;
}

function Input({
  className,
  type,
  startIcon,
  endIcon,
  wrapperClassName,
  ...props
}: InputProps) {
  return (
    <div className={cn("relative flex w-full items-center", wrapperClassName)}>
      {startIcon && (
        <span className="absolute start-3 z-10 flex items-center justify-center text-muted-foreground">
          {startIcon}
        </span>
      )}

      <InputPrimitive
        type={type}
        data-slot="input"
        className={cn(
          "h-10 w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none",
          "placeholder:text-muted-foreground",
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
          "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
          startIcon && "ps-10",
          endIcon && "pe-10",
          className
        )}
        {...props}
      />

      {endIcon && (
        <span className="absolute end-3 z-10 flex items-center justify-center text-muted-foreground">
          {endIcon}
        </span>
      )}
    </div>
  );
}

export { Input };
export type { InputProps };
