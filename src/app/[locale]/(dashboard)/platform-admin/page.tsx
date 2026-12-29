import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { OverviewDashboard } from "@/features/platform-admin/components/overview/overview-dashboard";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default function PlatformAdminOverviewPage() {
    return <OverviewDashboard />;
}
