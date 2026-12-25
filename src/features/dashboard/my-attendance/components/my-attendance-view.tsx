import { getTranslations } from "next-intl/server";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import type { MyAttendanceData } from "../types";
import { AttendanceCalendar } from "./attendance-calendar";
import { AttendanceKpiCards } from "./attendance-kpi-cards";
import { RecentSessionsCard } from "./recent-sessions-card";

interface MyAttendanceViewProps {
    data: MyAttendanceData;
}

/**
 * Presentation-only body of My Attendance: page header, KPI row, calendar and
 * recent sessions. The same view serves the mentor and student dashboards.
 */
export async function MyAttendanceView({ data }: MyAttendanceViewProps) {
    const t = await getTranslations("dashboardMyAttendance");

    return (
        <div className="flex flex-col gap-6">
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.description")}
            />

            <AttendanceKpiCards metrics={data.metrics} />

            <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2">
                <AttendanceCalendar month={data.calendar} />
                <RecentSessionsCard sessions={data.recentSessions} />
            </div>
        </div>
    );
}
