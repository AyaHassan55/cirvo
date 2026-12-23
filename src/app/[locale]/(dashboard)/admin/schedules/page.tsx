import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SchedulesDashboard } from "@/features/dashboard/schedules/components/schedules-dashboard";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Schedules — weekly recurring-session grid (Figma 360:19852) with the
 * "New schedule" dialog (360:19966). The heading uses the shared
 * `DashboardPageHeader`; filtering and the dialog live in the client wrapper.
 */
export default async function SchedulesPage() {
    const t = await getTranslations("dashboard");

    return (
        <>
            <DashboardPageHeader
                title={t("schedules.page.title")}
                description={t("schedules.page.subtitle")}
            />
            <SchedulesDashboard />
        </>
    );
}
