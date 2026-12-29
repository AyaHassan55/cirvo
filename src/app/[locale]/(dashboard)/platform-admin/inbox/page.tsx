import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { InboxDashboard } from "@/features/platform-admin/components/inbox/inbox-dashboard";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default function PlatformAdminInboxPage() {
    return <InboxDashboard />;
}
