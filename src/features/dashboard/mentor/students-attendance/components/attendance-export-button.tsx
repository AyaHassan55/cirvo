
"use client";

import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { MOCK_ATTENDANCE_STUDENTS } from "../data/attendance-data";

export function AttendanceExportButton() {
    const t = useTranslations("dashboardMentor");

    const handleExport = () => {
        const headers = [
            t("studentsAttendance.table.student"),
            t("studentsAttendance.table.schedule"),
            t("studentsAttendance.table.firstJoin"),
            t("studentsAttendance.table.lateness"),
            t("studentsAttendance.table.connected"),
            t("studentsAttendance.table.status"),
        ];

        const rows = MOCK_ATTENDANCE_STUDENTS.map((student) => [
            student.name,
            student.schedule,
            student.firstJoin,
            student.lateness,
            student.connected,
            t(`studentsAttendance.status.${student.status}`),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) =>
                row
                    .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                    .join(","),
            )
            .join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "students-attendance.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <Button
            type="button"
            variant="outline"
            onClick={handleExport}
            className="gap-2"
        >
            <Download className="size-4" />
            {t("studentsAttendance.export")}
        </Button>
    );
}
