import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PlansDashboard } from "@/features/platform-admin/components/plans/plans-dashboard";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default function PlatformAdminPlansPage() {
    return <PlansDashboard />;
}
