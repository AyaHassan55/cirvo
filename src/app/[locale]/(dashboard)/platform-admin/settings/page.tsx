import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SettingsDashboard } from "@/features/platform-admin/components/settings/settings-dashboard";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default function PlatformAdminSettingsPage() {
    return <SettingsDashboard />;
}
