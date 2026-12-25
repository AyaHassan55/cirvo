import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { OrganizationSettingsScreen } from "@/features/organization-settings/components/organization-settings-screen";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboardPreferences");
    return { title: t("page.title") };
}

/**
 * Admin Preferences route, backed by the real organization settings API
 * (GET/PATCH /orgs/{organization}). Mentor and student preferences remain
 * static design pages.
 */
export default function AdminPreferencesPage() {
    return <OrganizationSettingsScreen />;
}
