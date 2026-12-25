import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SupportCalloutProps {
    title: string;
    description: string;
    action: ReactNode;
    className?: string;
}

/** Light callout with a title, one line and a trailing action. */
export function SupportCallout({
    title,
    description,
    action,
    className,
}: SupportCalloutProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 rounded-[14px] bg-[#F0F1F5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:bg-[#1A2233]",
                className,
            )}
        >
            <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-[18px] font-bold leading-6 text-gray-950">
                    {title}
                </h2>
                <p className="text-sm leading-6 text-text-muted">
                    {description}
                </p>
            </div>

            <div className="shrink-0">{action}</div>
        </div>
    );
}
