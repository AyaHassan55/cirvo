import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ReportsDashboard } from "@/features/dashboard/admin/reports/components/reports-dashboard";
import { ReportsManagement } from "@/features/dashboard/admin/reports/components/reports-management";
import { ReportsTableSection } from "@/features/dashboard/admin/reports/components/reports-table-section";
import { ReportsTitleRow } from "@/features/dashboard/admin/reports/components/reports-title-row";
import { getReportRows } from "@/features/dashboard/admin/reports/data/reports-data";
import { returnToken } from "@/lib/auth/return-token";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Reports heading, the range controls with
 * the scheduled-vs-connected and punctuality charts, the by-member table,
 * and the connected report settings/recipients/delivery history sections.
 */
export default async function ReportsPage() {
    const [rows, user] = await Promise.all([getReportRows(), returnToken()]);
    const membership = user?.memberships?.[0] ?? null;
    const organizationId = membership?.organizationId ?? null;
    const isAdmin = membership?.role?.trim().toLowerCase() === "admin";

    return (
        <>
            <ReportsTitleRow />
            {isAdmin ? (
                <>
                    <ReportsDashboard />
                    <ReportsTableSection rows={rows} />
                </>
            ) : null}
            <ReportsManagement
                organizationId={organizationId}
                isAdmin={isAdmin}
            />
        </>
    );
}
