import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface CellProps {
    children: ReactNode;
    className?: string;
}

/** Primary table text: 14px Inter Regular in `--gray-950`. */
export function TextCell({ children, className }: CellProps) {
    // `text-[14px]` (not `text-14`) so twMerge can't group it with the color.
    return <span className={cn("block truncate text-[14px] leading-5 text-gray-950", className)}>{children}</span>;
}

/** Secondary table text: 12px Inter Regular in `--gray-400` — dates, counts, meta. */
export function MutedCell({ children, className }: CellProps) {
    return <span className={cn("block truncate text-[12px] leading-4 text-gray-400", className)}>{children}</span>;
}

interface AvatarCellProps {
    initials: string;
    name: ReactNode;
    /** Second line under the name (role, team, …). */
    meta?: ReactNode;
    /** Classes for the avatar circle (background color, …). */
    avatarClassName?: string;
    className?: string;
}

/** Avatar + two-line label cell (Figma "Member" column). */
export function AvatarCell({ initials, name, meta, avatarClassName, className }: AvatarCellProps) {
    return (
        <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
            <span
                aria-hidden
                className={cn(
                    "grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full font-readex text-12 font-semibold text-white",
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
    /** Badge text/dot color. */
    color: string;
    /** Badge background — defaults to `color` at 15% opacity (`#rrggbb26`). */
    background?: string;
    className?: string;
}

/** Status badge: tinted pill with a leading dot (Figma "Status" column). */
export function BadgeCell({ label, color, background, className }: BadgeCellProps) {
    return (
        <span
            className={cn(
                "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-readex text-[12.5px] leading-4",
                className,
            )}
            style={{ color, backgroundColor: background ?? `${color}26` }}
        >
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            {label}
        </span>
    );
}

/** Trailing action cell — lays out the row's action control(s). */
export function ActionCell({ children, className }: CellProps) {
    return <span className={cn("flex items-center gap-2", className)}>{children}</span>;
}
