import { getTranslations } from "next-intl/server";

import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";

import { DriveConnectionCard } from "./drive-connection-card";
import { RecordingsTable } from "./recordings-table";


//   Shared Recordings page 
 

export async function RecordingsPage() {
    const t = await getTranslations("dashboard");

    return (
        <>
            <DashboardPageHeader
                title={t("recordings.page.title")}
                description={t("recordings.page.subtitle")}
            />

            <SectionFadeIn delay={0.05}>
                <DriveConnectionCard />
            </SectionFadeIn>

            <SectionFadeIn delay={0.1}>
                <div className="rounded-[14px] border border-dashboard-students-border bg-card p-5">
                    <RecordingsTable />
                </div>
            </SectionFadeIn>
        </>
    );
}
