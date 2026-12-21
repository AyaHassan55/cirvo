import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface IconInfoCardProps {
    icon: ReactNode;
    title: string;
    description: string;
    footer?: ReactNode;
    iconClassName?: string;
    className?: string;
}

/** White info card with a tinted icon tile, used by Security and Help. */
export function IconInfoCard({
    icon,
    title,
    description,
    footer,
    iconClassName,
    className,
}: IconInfoCardProps) {
    return (
        <article
            className={cn(
                "flex flex-col rounded-[14px] border border-[#E5E8F1] bg-card p-5 dark:border-[#263147]",
                className,
            )}
        >
            <span
                aria-hidden
                className={cn(
                    "grid size-11 place-items-center rounded-[10px] bg-[#F0EFF5] text-primary-500",
                    iconClassName,
                )}
            >
                {icon}
            </span>

            <h3 className="mt-4 text-[18px] font-bold leading-6 text-gray-950">
                {title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-text-muted">
                {description}
            </p>

            {footer && <div className="mt-3">{footer}</div>}
        </article>
    );
}
