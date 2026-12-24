
import { getTranslations } from "next-intl/server";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import { AttendanceTable } from "./attendance-table";
import { AttendanceExportButton } from "./attendance-export-button";

import { MOCK_ATTENDANCE_STUDENTS } from "../data/attendance-data";
import { AttendanceStats } from "./attendance-stats";


export async function AttendanceContent() {
    const t = await getTranslations("dashboardMentor");

    return (
        <div className="space-y-6">
            <DashboardPageHeader
                title={t("studentsAttendance.page.title")}
                description={t("studentsAttendance.page.description")}
                actions={<AttendanceExportButton />}
            />
          
            <AttendanceStats />
            <AttendanceTable students={MOCK_ATTENDANCE_STUDENTS} />
        </div>
    );
}
