import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ReportsDashboard } from "@/features/dashboard/admin/reports/components/reports-dashboard";
import { ReportsTableSection } from "@/features/dashboard/admin/reports/components/reports-table-section";
import { ReportsTitleRow } from "@/features/dashboard/admin/reports/components/reports-title-row";
import { getReportRows } from "@/features/dashboard/admin/reports/data/reports-data";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

/**
 * Admin · Reports  heading, the range controls with
 * the scheduled-vs-connected and punctuality charts, and the by-member table
 * built on the shared `DataTable`.
 */
export default async function ReportsPage() {
    const rows = await getReportRows();

    return (
        <>
            <ReportsTitleRow />
            <ReportsDashboard />
            <ReportsTableSection rows={rows} />
        </>
    );
}
