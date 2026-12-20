
import { ActivityTimeline } from "@/features/dashboard/admin/audit-log/components/audit-log";
import { activityTimelineData } from "@/features/dashboard/admin/audit-log/data/audit-log.data";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";


export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}


//   Admin · Audit-log

export default function AccessLinkPage() {

    return <>
        <DashboardPageHeader
            title={"Audit logs"}
            description={'Track all important actions and events in your workspace.'}

        />
        <ActivityTimeline items={activityTimelineData} />


    </>;
}
