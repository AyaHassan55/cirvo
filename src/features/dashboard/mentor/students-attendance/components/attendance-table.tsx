
"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";

import type {
    AttendanceStatus,
    AttendanceStudent,
} from "../types/attendance.types";

interface AttendanceTableProps {
    students: AttendanceStudent[];
}

const STATUS_STYLES: Record<AttendanceStatus, string> = {
    onTime: "border-transparent bg-emerald-50 text-emerald-700",
    excused: "border-transparent bg-blue-50 text-blue-600",
    late: "border-transparent bg-amber-50 text-amber-700",
    absent: "border-transparent bg-red-50 text-red-600",
    partial: "border-transparent bg-blue-50 text-blue-600",
};

export function AttendanceTable({ students }: AttendanceTableProps) {
    const t = useTranslations("dashboardMentor");

    const columns = [
        {
            id: "student",
            header: t("studentsAttendance.table.student"),
            width: 180,
            grow: true,
            cell: (student: AttendanceStudent) => (
                <div className="flex min-w-0 items-center gap-2">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                        {student.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                            {student.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                            {t("studentsAttendance.table.role")}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            id: "schedule",
            header: t("studentsAttendance.table.schedule"),
            width: 145,
            cell: (student: AttendanceStudent) => (
                <span className="whitespace-nowrap text-xs text-foreground">
                    {student.schedule}
                </span>
            ),
        },
        {
            id: "firstJoin",
            header: t("studentsAttendance.table.firstJoin"),
            width: 75,
            cell: (student: AttendanceStudent) => (
                <span className="text-xs text-foreground">
                    {student.firstJoin}
                </span>
            ),
        },
        {
            id: "lateness",
            header: t("studentsAttendance.table.lateness"),
            width: 65,
            cell: (student: AttendanceStudent) => (
                <span className="text-xs text-foreground">
                    {student.lateness}
                </span>
            ),
        },
        {
            id: "connected",
            header: t("studentsAttendance.table.connected"),
            width: 85,
            cell: (student: AttendanceStudent) => (
                <span className="whitespace-nowrap text-xs text-foreground">
                    {student.connected}
                </span>
            ),
        },
        {
            id: "status",
            header: t("studentsAttendance.table.status"),
            width: 85,
            cell: (student: AttendanceStudent) => (
                <Badge
                    variant="outline"
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[student.status]}`}
                >
                    <span className="me-1 size-1.5 rounded-full bg-current" />
                    {t(`studentsAttendance.status.${student.status}`)}
                </Badge>
            ),
        },
        {
            id: "action",
            header: "",
            width: 100,
            cell: () => (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-lg px-3 text-xs font-normal text-muted-foreground"
                >
                    {t("studentsAttendance.table.requestEdit")}
                </Button>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            rows={students}
            rowKey={(student) => student.id}
            headerHeight={38}
            rowHeight={47}
            columnGap={12}
            headerBodyGap={8}
            className="rounded-xl border border-border bg-card p-3"
            headerClassName="bg-muted/60"
            rowClassName="border-b border-border last:border-b-0 bg-card"
            emptyMessage={t("studentsAttendance.table.empty")}
        />
    );
}
