
import type { ReactNode } from "react";
import { cn } from "cn";

interface AuthFormFieldProps {
    id: string;
    label: string;
    error?: string;
    children: ReactNode;
    className?: string;
}

export function AuthFormField({
    id,
    label,
    error,
    children,
    className,
}: AuthFormFieldProps) {
    return (
        <div className={cn("flex w-full flex-col gap-2", className)}>
            <label
                htmlFor={id}
                className="text-sm font-medium text-gray-900"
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
