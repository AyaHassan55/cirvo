import type { ReactNode } from "react";
import { cn } from "cn";

interface AuthFormFieldProps {
    id: string;
    label: string;
    error?: string;
    children: ReactNode;
    className?: string;
    labelClassName?: string;
}

export function AuthFormField({
    id,
    label,
    error,
    children,
    className,
    labelClassName,
}: AuthFormFieldProps) {
    return (
        <div className={cn("flex w-full flex-col gap-1.5", className)}>
            <label
                htmlFor={id}
                className={cn(
                    "text-xs font-semibold text-[#121214] dark:text-[#E6E9F0]",
                    labelClassName,
                )}
            >
                {label}
            </label>

            {children}

            {error && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="text-xs font-medium text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
