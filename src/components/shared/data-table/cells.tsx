import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface CellProps {
    children: ReactNode;
    className?: string;
}

export function TextCell({ children, className }: CellProps) {
    
    return <span className={cn("block truncate text-14 leading-5 text-gray-950", className)}>{children}</span>;
}


export function MutedCell({ children, className }: CellProps) {
    return <span className={cn("block truncate text-12 leading-4 text-gray-400", className)}>{children}</span>;
}

interface AvatarCellProps {
    initials: string;
    name: ReactNode;
    meta?: ReactNode;
    avatarClassName?: string;
    className?: string;
}


export function AvatarCell({ initials, name, meta, avatarClassName, className }: AvatarCellProps) {
    return (
        <span className={cn("flex min-w-0 items-center gap-2", className)}>
            <span
                aria-hidden
                className={cn(
                    "grid h-7.5 w-7.5 shrink-0 place-items-center rounded-full  text-10 font-medium text-white",
                    avatarClassName,
                )}
            >
                {initials}
            </span>
            <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-14 font-medium leading-5 text-gray-950">{name}</span>
                {meta ? <span className="truncate text-12 leading-4 text-gray-400">{meta}</span> : null}
            </span>
        </span>
    );
}

interface BadgeCellProps {
    label: string;
    color: string;
    background?: string;
    className?: string;
}


export function BadgeCell({ label, color, background, className }: BadgeCellProps) {
    return (
        <span
            className={cn(
                "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1  text-12.5 leading-4",
                className,
            )}
            style={{ color, backgroundColor: background ?? `${color}26` }}
        >
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            {label}
        </span>
    );
}

export function ActionCell({ children, className }: CellProps) {
    return <span className={cn("flex items-center gap-2", className)}>{children}</span>;
}
