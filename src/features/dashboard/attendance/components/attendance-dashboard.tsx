"use client";

import { useTranslations } from "next-intl";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import { AttendanceCleanupSection } from "./attendance-cleanup";
import { CorrectionRequestsSection } from "./attendance-correction-requests";
import { AttendanceStats } from "./attendance-stats";
import { AttendanceTable } from "./attendance-table";
import { AttendanceTitleRow } from "./attendance-title-row";

interface AttendanceDashboardProps {
    organizationId: string | null;
    isAdmin: boolean;
}

export function AttendanceDashboard({
    organizationId,
    isAdmin,
}: AttendanceDashboardProps) {
    const t = useTranslations("dashboard");
    const tAttendance = useTranslations("dashboardAttendance");

    if (!isAdmin) {
        return (
            <>
                <DashboardPageHeader
                    title={t("attendance.page.title")}
                    description={t("attendance.page.subtitle")}
                />
                <AccessDenied
                    title={tAttendance("access.title")}
                    description={tAttendance("access.description")}
                />
            </>
        );
    }

    if (!organizationId) {
        return (
            <>
                <DashboardPageHeader
                    title={t("attendance.page.title")}
                    description={t("attendance.page.subtitle")}
                />
                <DashboardErrorState
                    title={tAttendance("table.loadErrorTitle")}
                    message={tAttendance("feedback.noOrganization")}
                />
            </>
        );
    }

    return (
        <>
            <AttendanceTitleRow />
            <AttendanceStats organizationId={organizationId} />
            <section className="flex flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-card p-5">
                <AttendanceTable organizationId={organizationId} />
            </section>
            <CorrectionRequestsSection organizationId={organizationId} />
            <AttendanceCleanupSection organizationId={organizationId} />
        </>
    );
}
