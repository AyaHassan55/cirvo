import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { OrganizationsDashboard } from "@/features/platform-admin/components/organizations/organizations-dashboard";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPlatformAdmin");
    return { title: t("meta.title") };
}

export default function PlatformAdminOrganizationsPage() {
    return <OrganizationsDashboard />;
}
