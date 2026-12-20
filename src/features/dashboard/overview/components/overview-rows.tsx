import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import type {
    OverviewPersonRow as PersonRow,
    OverviewRecordingRow as RecordingRow,
    OverviewSessionRow as SessionRow,
} from "../config/types";

/* ------------------------------------------------------------------ */
/* Status pills (dot + label, geometry per Figma frame)                */
/* ------------------------------------------------------------------ */

const SESSION_STATUS_CLASS: Record<SessionRow["status"], string> = {
    upcoming: "bg-[#E7F2F8] text-[#2F8BFF]",
    inProgress: "bg-[#EFF5F3] text-[#0EA371]",
    completed: "bg-[#F0F1F5] text-[#2346A8]",
    canceled: "bg-[#F5F0F0] text-[#E0435C]",
};

const PERSON_STATUS_CLASS: Record<PersonRow["status"], string> = {
    present: "bg-[#EFF5F3] text-[#0EA371]",
    late: "bg-[#F6F2EF] text-[#B45309]",
    absent: "bg-[#F5F0F0] text-[#E0435C]",
};

function Pill({
    className,
    children,
    rounded,
}: {
    className: string;
    children: string;
    rounded?: boolean;
}) {
    return (
        <span
            className={cn(
                "inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 font-pjs text-13 leading-4",
                rounded ? "rounded-full" : "rounded-6",
                className,
            )}
        >
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
            {children}
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Row list wrappers (Figma: divider between rows)                     */
/* ------------------------------------------------------------------ */

function RowList({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "flex h-full flex-col divide-y divide-[#DDE3F2]",
                className,
            )}
        >
            {children}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Session list (Mentor)                                               */
/* ------------------------------------------------------------------ */

const SESSION_ROW_CLASS = {
    mentor: "h-[54px] px-4 py-2",
    student: "h-[52px] py-1",
} as const;

export function OverviewSessionRow({
    rows,
    variant,
}: {
    rows: SessionRow[];
    variant: "mentor" | "student";
}) {
    return (
        <RowList>
            {rows.map((row) => (
                <div
                    key={`${row.title}-${row.meta}`}
                    className={cn(
                        "flex items-center gap-2",
                        SESSION_ROW_CLASS[variant],
                    )}
                >
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-pjs text-14 font-medium leading-5 text-gray-950">
                            {row.title}
                        </span>
                        <span className="truncate font-pjs text-12 leading-4 text-gray-400">
                            {row.meta}
                        </span>
                    </div>
                    {row.time && (
                        <span className="shrink-0 font-pjs text-12 leading-4 text-gray-400">
                            {row.time}
                        </span>
                    )}
                    <Pill
                        className={SESSION_STATUS_CLASS[row.status]}
                        rounded={variant === "student"}
                    >
                        {row.statusLabel}
                    </Pill>
                </div>
            ))}
        </RowList>
    );
}

/* ------------------------------------------------------------------ */
/* People list (Student)                                               */
/* ------------------------------------------------------------------ */

export function OverviewPersonRow({ rows }: { rows: PersonRow[] }) {
    return (
        <RowList>
            {rows.map((row) => (
                <div
                    key={row.name}
                    className="flex h-15.75 items-center gap-3 px-4 py-3"
                >
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#D7D5EC] font-pjs text-14 font-bold text-primary-500">
                        {row.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-pjs text-14 leading-5 text-gray-950">
                            {row.name}
                        </span>
                        <span className="truncate font-pjs text-12 leading-4 text-gray-400">
                            {row.group}
                        </span>
                    </div>
                    <Pill className={PERSON_STATUS_CLASS[row.status]}>
                        {row.statusLabel}
                    </Pill>
                </div>
            ))}
        </RowList>
    );
}

/* ------------------------------------------------------------------ */
/* Recordings (Student)                                                */
/* ------------------------------------------------------------------ */

export function OverviewRecordingRow({
    rows,
    variant,
}: {
    rows: RecordingRow[];
    variant: "mentor" | "student";
}) {
    return (
        <RowList className={variant === "mentor" ? "divide-[#C3C6CA]" : undefined}>
            {rows.map((row) => (
                <div
                    key={row.title}
                    className={cn(
                        "flex items-center gap-2 px-4",
                        variant === "mentor" ? "h-[54px] py-2" : "h-17 py-2",
                    )}
                >
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-pjs text-14 font-medium leading-5 text-gray-950">
                            {row.title}
                        </span>
                        <span className="truncate font-pjs text-12 leading-4 text-gray-400">
                            {row.meta}
                        </span>
                    </div>
                </div>
            ))}
        </RowList>
    );
}

/* ------------------------------------------------------------------ */
/* Mentor note (plain lines)                                           */
/* ------------------------------------------------------------------ */

export function OverviewNoteLines({ lines }: { lines: string[] }) {
    return (
        <RowList className="divide-[#C3C6CA]">
            {lines.map((line) => (
                <div key={line} className="flex h-12 items-center px-4">
                    <span className="truncate font-pjs text-14 leading-5 text-gray-950">
                        {line}
                    </span>
                </div>
            ))}
        </RowList>
    );
}
