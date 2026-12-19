import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { StudentsDashboard } from "@/features/dashboard/admin/students/components/students-dashboard";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

export default async function StudentsPage() {
    const t = await getTranslations("dashboardAdminStudent");

    return (
        <>
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
            />
            <StudentsDashboard />
        </>
    );
}
