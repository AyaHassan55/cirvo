"use client";

import { useTranslations } from "next-intl";

import {
    DataTable,
    type DataTableColumn,
} from "@/components/shared/data-table";

import type { StudentRow, StudentStatus } from "../types";

const STATUS_DOT_CLASS: Record<StudentStatus, string> = {
    ontime: "bg-dashboard-members-active",
    late: "bg-dashboard-students-warning",
    absent: "bg-dashboard-students-danger",
    info: "bg-dashboard-members-pending",
};

const STATUS_TEXT_CLASS: Record<StudentStatus, string> = {
    ontime: "text-dashboard-members-active",
    late: "text-dashboard-students-warning",
    absent: "text-dashboard-students-danger",
    info: "text-dashboard-members-pending",
};

const STATUS_LABEL_KEY: Record<StudentStatus, string> = {
    ontime: "status.ontime",
    late: "status.late",
    absent: "status.absent",
    info: "status.info",
};

function attendanceBarColor(pct: number): string {
    if (pct >= 85) return "bg-success-500";
    if (pct >= 80) return "bg-warning-500";
    return "bg-error-500";
}

function attendanceTextColor(pct: number): string {
    if (pct >= 85) return "text-gray-950";
    if (pct >= 80) return "text-warning-500";
    return "text-error-500";
}

function lateTextColor(count: number): string {
    return count >= 5 ? "text-warning-500" : "text-dashboard-students-dark-text";
}

interface StudentsTableProps {
    rows: StudentRow[];
    selectedId: string;
    onSelect: (id: string) => void;
}

export function StudentsTable({ rows, selectedId, onSelect }: StudentsTableProps) {
    const t = useTranslations("dashboardAdminStudent");
    const tDashboard = useTranslations("dashboard");
    const header = (label: string) => (
        <span className="font-inter whitespace-nowrap">{label}</span>
    );

    const columns: DataTableColumn<StudentRow>[] = [
        {
            id: "student",
            header: header(t("columns.student")),
            width: 170,
            grow: true,
            cell: (row) => (
                <button
                    type="button"
                    onClick={() => onSelect(row.id)}
                    className="flex w-full min-w-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                >
                    <span
                        aria-hidden
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-dashboard-team-violet font-readex text-12 font-semibold leading-[1.55] text-white"
                    >
                        {row.initials}
                    </span>
                    <span className="flex min-w-0 flex-col gap-px">
                        <span className="truncate font-inter text-16 leading-[22px] font-medium text-gray-950">
                            {row.name}
                        </span>
                        <span className="truncate font-inter text-14 leading-5 text-gray-400">
                            {row.mobile}
                        </span>
                    </span>
                </button>
            ),
        },
        {
            id: "cohort",
            header: header(t("columns.cohort")),
            width: 70,
            cell: (row) => (
                <span className="block truncate font-inter text-16 leading-[22px] font-medium text-gray-950">
                    {tDashboard(`filter.${row.team}`)}
                </span>
            ),
        },
        {
            id: "mentor",
            header: header(t("columns.mentor")),
            width: 100,
            cell: (row) => (
                <span className="block truncate font-inter text-16 leading-[22px] font-medium text-gray-950">
                    {row.mentor}
                </span>
            ),
        },
        {
            id: "attendance",
            header: header(t("columns.attendance")),
            width: 130,
            cell: (row) => (
                <span className="flex items-center gap-2">
                    <span
                        className={`font-inter text-14 leading-5 font-medium ${attendanceTextColor(row.attendancePct)}`}
                    >
                        {row.attendancePct}%
                    </span>
                    <span
                        aria-hidden
                        className="h-1.5 w-[70px] shrink-0 overflow-hidden rounded-full bg-dashboard-students-surface"
                    >
                        <span
                            className={`block h-full rounded-full ${attendanceBarColor(row.attendancePct)}`}
                            style={{ width: `${row.attendancePct}%` }}
                        />
                    </span>
                </span>
            ),
        },
        {
            id: "late",
            header: header(t("columns.late")),
            width: 50,
            cell: (row) => (
                <span
                    className={`block font-inter text-16 leading-[22px] font-medium ${lateTextColor(row.lateCount)}`}
                >
                    {row.lateCount}
                </span>
            ),
        },
        {
            id: "status",
            header: header(t("columns.status")),
            width: 100,
            cell: (row) => (
                <span
                    className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-readex text-12-5 leading-[1.55] ${STATUS_TEXT_CLASS[row.status]}`}
                >
                    <span
                        aria-hidden
                        className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[row.status]}`}
                    />
                    {t(STATUS_LABEL_KEY[row.status])}
                </span>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row.id}
            rowClassName={(row) =>
                `cursor-pointer transition-colors ${row.id === selectedId
                    ? "bg-dashboard-primary-selected"
                    : "bg-transparent hover:bg-dashboard-students-surface"
                }`
            }
            rowHeight={63}
            headerHeight={42}
            columnGap={12}
            headerBodyGap={0}
            emptyMessage={t("tableEmpty")}
        />
    );
}
